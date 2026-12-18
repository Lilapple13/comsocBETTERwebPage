import { ImageResponse } from "next/og";
import { SITE } from "@/lib/site";

export const alt = `${SITE.nombre} ${SITE.universidad}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 84px",
          background: "linear-gradient(135deg, #060a12 0%, #0b1628 65%, #071b2e 100%)",
          color: "#f4f7fb",
          fontFamily: "sans-serif",
          borderTop: "6px solid #00a3e0",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "16px",
            fontSize: 22,
            letterSpacing: "0.22em",
            textTransform: "uppercase",
            color: "#00a3e0",
            fontWeight: 700,
          }}
        >
          <span>{SITE.nombre}</span>
          <span style={{ color: "#4b627d" }}>·</span>
          <span style={{ color: "#c9d4e3" }}>{SITE.universidad}</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "24px", maxWidth: "960px" }}>
          <div
            style={{
              fontSize: 66,
              lineHeight: 1.08,
              fontWeight: 700,
              letterSpacing: "-0.02em",
            }}
          >
            Impulsando el futuro de la tecnología
          </div>
          <div style={{ fontSize: 28, lineHeight: 1.4, color: "#9eb0c7" }}>
            {SITE.descripcion}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid #1d2c42",
            paddingTop: "24px",
            fontSize: 22,
            color: "#8fa2bb",
          }}
        >
          <span>Donde el talento se conecta</span>
          <span style={{ color: "#00a3e0" }}>{SITE.correo}</span>
        </div>
      </div>
    ),
    size,
  );
}
