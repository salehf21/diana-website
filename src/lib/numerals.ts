/** Arabic-Indic numerals for the bilingual plate notation (DESIGN_REVISIONS §10). */
export function arabicDigits(n: number): string {
  const digits = "٠١٢٣٤٥٦٧٨٩";
  return String(n)
    .padStart(2, "0")
    .replace(/\d/g, (d) => digits[Number(d)]);
}
