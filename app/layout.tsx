import "./globals.css";
export const metadata = { title: "BCA Grade Card Tracker", robots: { index: false } };
export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body className="bg-slate-50 text-slate-900 antialiased">{children}</body></html>;
}