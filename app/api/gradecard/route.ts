import { parseGradeCard } from "@/lib/parse";
import { evaluate } from "@/lib/evaluate";

const hits = new Map<string, number[]>(); // per-instance rate limit
const fail = (error: string, status: number) => Response.json({ error }, { status });

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0] ?? "local";
  const recent = (hits.get(ip) ?? []).filter((t) => Date.now() - t < 60_000);
  if (recent.length >= 5) return fail("Too many searches. Wait a minute and try again.", 429);
  hits.set(ip, [...recent, Date.now()]);

  const { enrolment } = await req.json().catch(() => ({}));
  if (typeof enrolment !== "string" || !/^\d{9,10}$/.test(enrolment))
    return fail("Enter a 9 or 10 digit enrolment number.", 400);
  try {
    const url = `https://gradecard.ignou.ac.in/view_gradecard.aspx?eno=${enrolment}&prog=BCA&type=1`;
    const res = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(15_000) });
    if (!res.ok) return fail("IGNOU's portal returned an error. Try again later.", 502);
    const card = parseGradeCard(await res.text());
    if (!card || !card.rows.length) return fail("No BCA record found for this number.", 404);
    return Response.json({ ...card, rows: undefined, courses: evaluate(card.rows) }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    const changed = e instanceof Error && e.message === "PARSE_ERROR";
    return fail(changed ? "IGNOU's page layout has changed." : "Could not reach IGNOU. Try again later.", 502);
  }
}