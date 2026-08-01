import type { NextConfig } from "next";

/**
 * `/work/*` was the pre-CHANGE_REQUEST_02 information architecture, and
 * `/work/packaging` in particular was a single page that wrongly held two
 * unrelated clients. Every old URL keeps working and lands somewhere true:
 * split projects land on the collection they now live in, everything else on
 * its own case under the right category.
 */
const CASE_MOVES: Record<string, string> = {
  "it-grows-within": "/art/it-grows-within",
  zad: "/art/zad",
  "all-that-pulse": "/art/all-that-pulse",
  metafour: "/art/metafour",
  "palestine-books": "/design/palestine-books",
  "horans-eagle": "/design/horans-eagle",
  "kitco-kettle-cooked": "/design/kitco-kettle-cooked",
  "rowaq-al-ordon": "/design/rowaq-al-ordon",
  yamam: "/design/yamam",
  ajbal: "/design/ajbal",
  logofolio: "/design/logofolio",
  ackd: "/design/ackd-consult",
  experia: "/design/experia",
  "hadils-makery": "/design/hadils-makery",
  // Split: one page had become two clients / eight clients.
  packaging: "/design#packaging",
  "selected-posters": "/design#campaigns",
};

const nextConfig: NextConfig = {
  // A stray package-lock.json in the home directory makes Next infer the wrong
  // workspace root; pin it to this project explicitly.
  turbopack: {
    root: __dirname,
  },
  async redirects() {
    return [
      { source: "/work", destination: "/design", permanent: true },
      ...Object.entries(CASE_MOVES).map(([from, destination]) => ({
        source: `/work/${from}`,
        destination,
        permanent: true,
      })),
      // Anything else under /work goes to the design index rather than a 404.
      { source: "/work/:slug", destination: "/design", permanent: true },
    ];
  },
};

export default nextConfig;
