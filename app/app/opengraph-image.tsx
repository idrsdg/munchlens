import { ImageResponse } from "next/og";

export const alt = "MunchLens — Fotoğrafla Kalori Takibi";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Paylaşım görseli: sakin sıcak gri stüdyo, mercek işareti, mürekkep başlık, tek persimmon vurgu. */
export default function OgImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: 1200,
          height: 630,
          background: "#EDEBE6",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "0 96px",
          fontFamily: "Georgia, serif",
          color: "#15181D",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 22, marginBottom: 56 }}>
          <svg width={72} height={72} viewBox="0 0 26 26">
            <circle cx="13" cy="13" r="12" fill="#15181D" />
            <circle cx="13" cy="13" r="6.2" fill="none" stroke="#F6F4EF" strokeWidth="1.4" />
            <circle cx="13" cy="13" r="2.2" fill="#E0512B" />
            <path d="M13 3.6v3M13 19.4v3M3.6 13h3M19.4 13h3" stroke="#F6F4EF" strokeWidth="1.2" />
          </svg>
          <span style={{ fontSize: 56, letterSpacing: -1.5 }}>MunchLens</span>
        </div>
        <p style={{ fontSize: 76, lineHeight: 1.04, letterSpacing: -2.5, margin: 0 }}>Fotoğrafla Kalori Takibi</p>
        <p style={{ fontSize: 30, color: "#4B5058", margin: "26px 0 0", fontFamily: "system-ui, sans-serif" }}>
          Yapay zeka ile anlık beslenme analizi
        </p>
        <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 52 }}>
          <div style={{ width: 12, height: 12, borderRadius: 12, background: "#E0512B" }} />
          <div style={{ width: 460, height: 2, background: "#D8D4CB" }} />
        </div>
      </div>
    ),
    { width: 1200, height: 630 }
  );
}
