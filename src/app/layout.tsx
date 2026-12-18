import type { Metadata } from "next";
import "@fontsource/barlow/400.css";
import "@fontsource/barlow/500.css";
import "@fontsource/barlow/600.css";
import "@fontsource/libre-caslon-text/400.css";
import "@fontsource/libre-caslon-text/400-italic.css";
import "@fontsource-variable/jetbrains-mono/index.css";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SITE, siteUrl } from "@/lib/site";
import { modoEjemplo } from "@/lib/data";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: `${SITE.nombre} ${SITE.universidad}`,
    template: `%s | ${SITE.nombre} ${SITE.universidad}`,
  },
  description: SITE.descripcion,
  openGraph: {
    type: "website",
    locale: "es_PE",
    siteName: `${SITE.nombre} ${SITE.universidad}`,
    title: `${SITE.nombre} ${SITE.universidad}`,
    description: SITE.descripcion,
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE.nombre} ${SITE.universidad}`,
    description: SITE.descripcion,
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const enModoEjemplo = modoEjemplo();
  return (
    <html lang="es" data-scroll-behavior="smooth" className="h-full antialiased">
      <body className="flex min-h-full flex-col">
        <a href="#contenido" className="saltar">
          Saltar al contenido
        </a>
        <Header />
        <main id="contenido" className="flex-1">
          {children}
        </main>
        <Footer enModoEjemplo={enModoEjemplo} />
      </body>
    </html>
  );
}
