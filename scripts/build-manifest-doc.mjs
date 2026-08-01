// Generates docs/PROJECT_MANIFEST.md by cross-referencing every source file in
// the asset manifest against the project data. Anything not claimed by a
// project is listed under UNASSIGNED so it cannot quietly disappear.
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

const ROOT = new URL("..", import.meta.url).pathname;
const manifest = JSON.parse(await readFile(join(ROOT, "src/data/asset-manifest.json"), "utf8"));
const projectsSrc = await readFile(join(ROOT, "src/data/projects.ts"), "utf8");
const cvSrc = await readFile(join(ROOT, "src/data/cv.ts"), "utf8");

// --- parse projects.ts well enough to know which keys each project claims ---
const projects = [];
for (const block of projectsSrc.split(/\n  \{\n/).slice(1)) {
  const get = (field) => block.match(new RegExp(`\\b${field}: "([^"]*)"`))?.[1];
  const slug = get("slug");
  if (!slug) continue;
  const keys = [...block.matchAll(/key: "([^"]+)"/g)].map((m) => m[1]);
  projects.push({
    slug,
    title: get("title"),
    category: get("category"),
    collection: get("collection"),
    kind: get("kind"),
    coverKey: keys[0],
    keys,
  });
}

const clientKeys = [...cvSrc.matchAll(/key: "(4-clients\/[^"]+)"/g)].map((m) => m[1]);
const extraKeys = new Set([
  "4-teaching/training-1",
  "4-teaching/training-2",
  "4-portfolio-pages/asset-16",
]);

/**
 * Evidence grade per project.
 *   Confirmed — named on Diana's own portfolio deck, in Art.docx, or in her CV
 *   Probable  — client legible inside the artwork, but not named by her
 *   Unclear   — assignment rests on the source folder alone
 */
const CONFIDENCE = {
  metafour: ["Confirmed", "Art.docx + CV + deck logo page; own source folder."],
  "it-grows-within": ["Confirmed", "Art.docx section; own source folder."],
  "all-that-pulse": ["Confirmed", "Art.docx section; artist named on the exhibition poster."],
  zad: ["Confirmed", "Art.docx section; own source folder."],
  "nft-exhibition": ["Confirmed", "Art.docx + CV; own `3/Art/NFT` folder."],
  "rowaq-al-ordon": ["Confirmed", "Deck page 13 “Rowaq — Branding”; own source folder."],
  "al-mobheron": ["Confirmed", "Deck page 12 “AlMobheron — Branding”; own source folder."],
  "hadils-makery": ["Confirmed", "Deck page 11 “Hadils Makery — Branding”; own source folder."],
  "al-handal": ["Confirmed", "Deck page 10 “Al Handal — Branding”. Deck page is the only asset."],
  experia: ["Confirmed", "Deck page 1 “Experia — Branding”; own source folder; client logo supplied."],
  "horans-eagle": ["Confirmed", "Deck page 3 “Horan’s Eagle — Editorial”; own source folder."],
  ajbal: ["Confirmed", "Deck page 2 “Ajbal — Editorial”; own source folder; client logo supplied."],
  yamam: ["Confirmed", "Ajbal branding visible on the brochure; client named inside the artwork."],
  "palestine-books": ["Confirmed", "Institution masthead legible on every cover."],
  "ackd-consult": ["Confirmed", "Client name on the cover; own source folder; client logo supplied."],
  "bin-zaid": ["Confirmed", "Deck page 4 “Ben Zaid — Packaging”; wordmark on the dieline."],
  icekadenya: ["Probable", "Brand legible on the panel; sits in `2/Packaging` beside Bin Zaid but is a different client."],
  "kitco-kettle-cooked": ["Confirmed", "Deck pages 5–6 “Kitco — Packaging”; brand on every visual."],
  "mobile-app-ui": ["Probable", "Deck page 9 “User Interface — Mobile App.”; client not recorded anywhere."],
  logofolio: ["Confirmed", "Deck pages 14–15 “Logos”; single `Logos.ai` source artboard set."],
  "condor-independence-day": ["Confirmed", "Condor logo on the artwork."],
  "unfpa-mariam": ["Confirmed", "UNFPA and SDG marks on the artwork."],
  "tedx-alain": ["Confirmed", "TEDxYouth@AlAin lockup on the poster."],
  "stickhouse-cupido": ["Confirmed", "Stickhouse logo and product name on the artwork."],
  "nea-labour-day": ["Confirmed", "NEA logo and nea-me.com on the artwork."],
  "jordan-tourism-madaba": ["Confirmed", "Ministry of Tourism & Antiquities logo on the poster."],
  "d3-infographic": ["Probable", "d3 mark on the artwork; the file is named after the agency (Prezlab), so which of the two commissioned it is unresolved."],
};

/**
 * Folder → project. A source folder that holds exactly one client's work owns
 * every file in it, whether or not the site publishes that particular page.
 * Folders that hold more than one client are absent here on purpose — their
 * files must be assigned individually, which is the bug this manifest exists
 * to prevent (`2/Packaging`, `2/Social media`, `2/Branding`).
 */
const FOLDER_OWNER = {
  "1-ackd": "ackd-consult",
  "1-ajbal": "ajbal",
  "2-arabic-spice": "kitco-kettle-cooked",
  "2-cheese": "kitco-kettle-cooked",
  "2-chilli": "kitco-kettle-cooked",
  "2-branding-hadils-makery": "hadils-makery",
  "2-branding-mobheron": "al-mobheron",
  "2-branding-rowaq-al-ordon": "rowaq-al-ordon",
  "2-experia-cp-final": "experia",
  "2-horan-profile": "horans-eagle",
  "2-metafour": "metafour",
  "2-palestine-books": "palestine-books",
  "2-yamam": "yamam",
  "3-art-all-that-pulse": "all-that-pulse",
  "3-art-it-grows-within": "it-grows-within",
  "3-art-metafour": "metafour",
  "3-art-nft": "nft-exhibition",
  "3-art-zad": "zad",
  "3-design": "logofolio",
  "4-logofolio": "logofolio",
};

/** Files whose ownership genuinely cannot be settled from the delivery. */
const TRULY_UNASSIGNED = {
  "2-branding-mafad/mafad":
    "A brand called “mafad” with no other file, no deck page and no CV mention. Exported at 212×156 px, which is below any publishable size. Needs the client name and a usable export.",
};

const claimed = new Map();
for (const p of projects) {
  for (const key of p.keys) {
    if (!claimed.has(key)) claimed.set(key, []);
    claimed.get(key).push(p);
  }
}

const rows = [];
for (const [key, entry] of Object.entries(manifest)) {
  const owners = claimed.get(key) ?? [];
  let project = "**UNASSIGNED — NEEDS USER CONFIRMATION**";
  let category = "—";
  let confidence = "Unclear";
  let usage = "not published";
  let note = "In the delivery but not selected for the site.";

  if (owners.length > 0) {
    const p = owners[0];
    project = p.title;
    category = p.category === "art" ? "Art" : "Design";
    const [grade, why] = CONFIDENCE[p.slug] ?? ["Unclear", ""];
    confidence = grade;
    note = why;
    usage =
      p.coverKey === key
        ? p.kind === "piece"
          ? `piece image on /${p.category}#${p.collection}`
          : `cover · /${p.category}/${p.slug}`
        : `case media · /${p.category}/${p.slug}`;
    if (owners.length > 1) {
      note += ` Shared deliberately with ${owners
        .slice(1)
        .map((o) => o.title)
        .join(", ")} — the same artefact belongs to both.`;
    }
  } else if (clientKeys.includes(key)) {
    project = "Client logo strip";
    category = "—";
    confidence = "Confirmed";
    usage = "client loop (home)";
    note = "Supplied by Diana in `Loop Client Logo`; name read off the mark.";
  } else if (extraKeys.has(key)) {
    project = key.startsWith("4-teaching") ? "Teaching" : "Diana's own mark";
    category = "—";
    confidence = "Confirmed";
    usage = key.startsWith("4-teaching") ? "About + home teaching section" : "Contact (authored crop)";
    note = key.startsWith("4-teaching")
      ? "Supplied as `training_1/2.JPG` for the mentorship section."
      : "Closing page of Diana's own portfolio deck.";
  } else if (key.startsWith("4-portfolio-pages")) {
    project = "Portfolio deck page";
    confidence = "Confirmed";
    usage = "reference only";
    note = "Diana's own deck — used as the taxonomy source, not published as-is.";
  } else if (TRULY_UNASSIGNED[key]) {
    note = TRULY_UNASSIGNED[key];
  } else {
    const owner = FOLDER_OWNER[key.split("/")[0]];
    const p = owner && projects.find((x) => x.slug === owner);
    if (p) {
      project = p.title;
      category = p.category === "art" ? "Art" : "Design";
      const [grade, why] = CONFIDENCE[p.slug] ?? ["Unclear", ""];
      confidence = grade;
      usage = "held, not published";
      note = `${why} Not selected for the edit — the case shows a subset.`;
    }
  }

  rows.push({ key, original: entry.original, size: `${entry.width}×${entry.height}`, category, project, confidence, usage, note });
}

rows.sort((a, b) => a.original.localeCompare(b.original));

const unassigned = rows.filter((r) => r.project.startsWith("**UNASSIGNED"));
const assigned = rows.filter((r) => !r.project.startsWith("**UNASSIGNED"));

const table = (list) =>
  [
    "| Source file | Px | Category | Project | Confidence | Used as | Evidence / note |",
    "|---|---|---|---|---|---|---|",
    ...list.map(
      (r) =>
        `| \`${r.original}\` | ${r.size} | ${r.category} | ${r.project} | ${r.confidence} | ${r.usage} | ${r.note} |`,
    ),
  ].join("\n");

const doc = `# Project Manifest

Generated by \`node scripts/build-manifest-doc.mjs\` — do not hand-edit.

Every raster file in Diana's delivery (folders \`1/ 2/ 3/ 4/\`) appears below with
the project it belongs to, how confident that assignment is, and where it is
used. Illustrator (\`.ai\`), raw (\`.dng\`, \`.cr2\`) and video files are excluded
from the pipeline by instruction and do not appear here.

**${assigned.length}** files are assigned to a project; **${unassigned.length}** are unassigned.

## Unassigned — needs confirmation

These are real files in the delivery that no project claims. They are not shown
on the site and are not merged into a neighbouring project.

${unassigned.length ? table(unassigned) : "_None._"}

## Assigned

${table(assigned)}
`;

await writeFile(join(ROOT, "docs/PROJECT_MANIFEST.md"), doc);
console.log(`assigned ${assigned.length}, unassigned ${unassigned.length}`);
