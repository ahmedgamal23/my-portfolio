import type { Metadata } from "next";
import AdminPanel from "@/components/admin-panel";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Content management", robots: { index: false, follow: false, noarchive: true } };

export default function AdminPage() { return <AdminPanel />; }
