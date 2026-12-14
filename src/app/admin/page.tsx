import type { Metadata } from "next";
import Dashboard from "./Dashboard";
import "@fortawesome/fontawesome-free/css/all.min.css";

export const metadata: Metadata = { title: "Dashboard", robots: { index: false, follow: false } };
export default function Page() {
  return <Dashboard />;
}
