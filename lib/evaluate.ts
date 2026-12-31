import { SUBJECTS } from "./subjects";
import type { Row } from "./parse";

export function evaluate(rows: Row[]) {
  const byCode = new Map(rows.map((r) => [r.code, r]));
  return SUBJECTS.map((s) => {
    const r = byCode.get(s.code);
    const reasons: string[] = [];
    let low = false;
    // Every mark is returned out of 100
    const mark = (label: string, v: number | null, max = 100) => {
      const score = v === null ? null : Math.round((v / (v > max ? 100 : max)) * 100);
      if (score === null) reasons.push(`${label} mark not declared`);
      else if (score < s.min) { low = true; reasons.push(`${label} ${score}/100 is below ${s.min}`); }
      return score;
    };
    let assignment: number | null = null, exam: number | null = null;
    let result: "passed" | "failed" | "pending" | "none" = "none";
    if (r && s.kind !== "project") {
      // Assignment is shown, but does not decide pass or fail
      assignment = r.assignment;
      exam = s.kind === "lab" ? mark("Lab", r.labs.find((v) => v !== null) ?? null) : mark("Theory", r.theory, s.theoryMax);
      const done = r.status === "COMPLETED";
      result = done || (exam !== null && !low) ? "passed" : low ? "failed" : "pending";
      if (done) reasons.length = 0;
      else if (result === "passed") reasons.push("Not yet marked completed by IGNOU");
    } else if (r) result = r.status === "COMPLETED" ? "passed" : "pending";
    return { ...s, assignment, exam, result, reasons };
  });
}
export type Course = ReturnType<typeof evaluate>[number];