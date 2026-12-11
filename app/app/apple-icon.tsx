import { ImageResponse } from "next/og";

export const sizes = { width: 180, height: 180 };
export const contentType = "image/png";

/** Uygulama ikonu: mercek işareti (mürekkep daire, kemik halka, persimmon merkez) sıcak gri zeminde. */
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: 180,
          height: 180,
          background: "#EDEBE6",
          borderRadius: 40,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <svg width={128} height={128} viewBox="0 0 26 26">
            <circle cx="13" cy="13" r="12" fill="#15181D" />
            <circle cx="13" cy="13" r="6.2" fill="none" stroke="#F6F4EF" strokeWidth="1.4" />
            <circle cx="13" cy="13" r="2.2" fill="#E0512B" />
            <path d="M13 3.6v3M13 19.4v3M3.6 13h3M19.4 13h3" stroke="#F6F4EF" strokeWidth="1.2" />
          </svg>
      </div>
    ),
    { width: 180, height: 180 }
  );
}
