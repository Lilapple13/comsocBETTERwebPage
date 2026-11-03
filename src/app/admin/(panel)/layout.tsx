import type { Metadata } from "next";
import { AdminNav } from "@/components/admin/AdminNav";
import { requerirAdmin } from "@/lib/admin";
import { modoEjemplo } from "@/lib/data";

export const metadata: Metadata = {
  title: { default: "Panel", template: "%s · Panel" },
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const admin = await requerirAdmin();
  return (
    <>
      <AdminNav admin={admin} />
      <div className="contenedor py-10 md:py-14">
        {modoEjemplo() ? (
          <p className="font-bold">El panel necesita la base de datos (DATABASE_URL).</p>
        ) : (
          children
        )}
      </div>
    </>
  );
}
