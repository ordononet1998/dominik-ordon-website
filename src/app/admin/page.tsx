import type { Metadata } from "next";

import { AdminStudio } from "@/components/admin/admin-studio";
import { getSiteContent } from "@/lib/content";

export const metadata: Metadata = {
  title: "Edycja treści",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return <AdminStudio baseline={getSiteContent()} />;
}
