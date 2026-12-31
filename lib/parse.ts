import * as cheerio from "cheerio";
export type Row = { code: string; assignment: number | null; labs: (number | null)[]; theory: number | null; status: string };
const ID = "#ctl00_ContentPlaceHolder1_";

export function parseGradeCard(html: string) {
  const $ = cheerio.load(html);
  const text = (id: string) => $(ID + id).text().trim();
  const table = $(ID + "gvDetail");
  if (!table.length) return null;
  const head = table.find("th").map((_, e) => $(e).text().trim().toUpperCase()).get();
  const col = (name: string) => {
    const i = head.indexOf(name);
    if (i < 0) throw new Error("PARSE_ERROR");
    return i;
  };
  const [c, a, t, s] = ["COURSE", "ASGN1", "TERM END THEORY", "STATUS"].map(col);
  const labCols = head.flatMap((h, i) => (/^LAB\d$/.test(h) ? [i] : []));
  const num = (v: string) => (/^\d+(\.\d+)?$/.test(v) ? Number(v) : null);
  const rows: Row[] = [];
  table.find("tr").each((_, tr) => {
    const td = $(tr).find("td").map((_, e) => $(e).text().trim()).get();
    const code = (td[c] ?? "").replace(/[^A-Z0-9]/gi, "").toUpperCase();
    if (code) rows.push({ code, assignment: num(td[a]), labs: labCols.map((i) => num(td[i])), theory: num(td[t]), status: td[s].toUpperCase() });
  });
  return { name: text("lblDispname"), programme: text("lblDispProgCode"), asOn: text("lblgcasondt"), rows };
}