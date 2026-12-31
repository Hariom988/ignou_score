"use client";
import { useState } from "react";
import type { Course } from "@/lib/evaluate";

type Card = { enrolment: string; name: string; programme: string; asOn: string; courses: Course[] };
const tone = {
  passed: { label: "Passed", pill: "bg-emerald-50 text-emerald-700 ring-emerald-200", row: "" },
  failed: { label: "Failed", pill: "bg-red-50 text-red-700 ring-red-200", row: "bg-red-50/40" },
  pending: { label: "Pending", pill: "bg-amber-50 text-amber-800 ring-amber-200", row: "bg-amber-50/40" },
  none: { label: "No record", pill: "bg-slate-50 text-slate-600 ring-slate-200", row: "" },
};

export default function Page() {
  const [enrolment, setEnrolment] = useState("");
  const [card, setCard] = useState<Card | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function search(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setError(""); setCard(null);
    try {
      const res = await fetch("/api/gradecard", { method: "POST", body: JSON.stringify({ enrolment }) });
      const data = await res.json();
      if (res.ok) setCard({ ...data, enrolment }); else setError(data.error);
    } catch { setError("Something went wrong. Check your connection and try again."); }
    setBusy(false);
  }
  const all = card?.courses ?? [];
  const count = (r: Course["result"]) => all.filter((c) => c.result === r).length;
  const credits = (list: Course[]) => list.reduce((n, c) => n + c.credits, 0);

  return (
    <main className="mx-auto max-w-4xl px-4 py-12">
      <h1 className="font-serif text-4xl text-[#14213d]">BCA Grade Card</h1>
      <p className="mt-2 text-slate-500">Unofficial view of IGNOU’s data</p>
      <form onSubmit={search} className="mt-8 flex gap-2 rounded-xl border border-slate-200 bg-white p-2 focus-within:border-[#14213d]">
        <input aria-label="Enrolment number" inputMode="numeric" maxLength={10} placeholder="Enter enrolment number"
          value={enrolment} onChange={(e) => setEnrolment(e.target.value.replace(/\D/g, ""))}
          className="min-w-0 flex-1 bg-transparent px-3 outline-none" />
        <button disabled={busy} className="rounded-lg bg-[#14213d] px-5 py-3 font-medium text-white disabled:opacity-60">
          {busy ? "Loading…" : "View grades"}
        </button>
      </form>
      {error && <p role="alert" className="mt-4 text-red-700">{error}</p>}

      {card && (
        <>
          <section className="mt-10 rounded-xl bg-[#14213d] p-6 text-white">
            <h2 className="font-serif text-2xl">{card.name}</h2>
            <p className="mt-1 text-sm text-slate-300">Enrolment {card.enrolment}, {card.programme}. Status as on {card.asOn}.</p>
          </section>

          {[1, 2, 3, 4, 5, 6].map((sem) => {
            const list = all.filter((c) => c.semester === sem);
            return (
              <section key={sem} className="mt-6 overflow-hidden rounded-xl border border-slate-200 bg-white">
                <div className="flex items-baseline justify-between px-5 py-4">
                  <h3 className="font-serif text-xl text-[#14213d]">Semester {sem}</h3>
                  <p className="text-sm text-slate-500">{list.filter((c) => c.result === "passed").length} of {list.length} passed</p>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[34rem] text-sm">
                    <thead className="border-y border-slate-200 bg-slate-50 text-slate-500">
                      <tr>{["Subject", "Assignment", "Theory / Lab", "Result"].map((h, i) => (
                        <th key={h} scope="col" className={`px-5 py-3 font-medium ${i ? "text-center" : "text-left"}`}>{h}</th>
                      ))}</tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {list.map((c) => (
                        <tr key={c.code} className={tone[c.result].row}>
                          <th scope="row" className="px-5 py-3 text-left font-normal">
                            <span className="font-semibold text-[#14213d]">{c.code}</span>
                            <span className="block text-slate-500">{c.title}</span>
                          </th>
                          <td className="px-5 text-center tabular-nums text-slate-500">{c.assignment ?? "-"}</td>
                          <td className="px-5 text-center text-base font-semibold tabular-nums">{c.exam ?? "-"}</td>
                          <td className="px-5 py-3 text-center">
                            <span className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ring-1 ${tone[c.result].pill}`}>{tone[c.result].label}</span>
                            {c.reasons.map((x) => <span key={x} className="mt-1 block text-xs text-slate-500">{x}</span>)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            );
          })}

          <section className="mt-8 rounded-xl border border-slate-200 bg-white p-6">
            <h3 className="font-serif text-xl text-[#14213d]">Summary</h3>
            <dl className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-5">
              {[["Total subjects", all.length], ["Passed", count("passed")], ["Failed", count("failed")], ["Pending", count("pending")], ["No record", count("none")]].map(([k, v]) => (
                <div key={k}><dt className="text-sm text-slate-500">{k}</dt><dd className="text-3xl font-semibold tabular-nums text-[#14213d]">{v}</dd></div>
              ))}
            </dl>
            <p className="mt-5 border-t border-slate-100 pt-4 text-sm text-slate-600">
              Credits from passed subjects: {credits(all.filter((c) => c.result === "passed"))} of {credits(all)}
            </p>
          </section>
        </>
      )}
    </main>
  );
}