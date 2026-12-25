import { ImageResponse } from "next/og";
import { SOFTWARE_LIST } from "@/data/software";
import { site } from "@/config/site";

export const alt =
  "VideoMotif — Best Video Editing Software Compared by Export Limits, Watermarks & Pricing";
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
          padding: "64px 72px",
          background:
            "linear-gradient(135deg, #FFF8F5 0%, #FFFFFF 55%, #FFF4EC 100%)",
          color: "#101217",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
            <div
              style={{
                width: "44px",
                height: "44px",
                borderRadius: "12px",
                background: "linear-gradient(135deg, #FF4824 0%, #FF9138 100%)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#FFFFFF",
                fontSize: "22px",
                fontWeight: 800,
              }}
            >
              V
            </div>
            <span
              style={{
                fontSize: "28px",
                fontWeight: 800,
                letterSpacing: "-0.02em",
              }}
            >
              {site.name}
            </span>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              padding: "8px 18px",
              borderRadius: "999px",
              border: "1px solid #E4E6EC",
              backgroundColor: "#FFFFFF",
              fontSize: "16px",
              fontWeight: 700,
              color: "#3F4452",
            }}
          >
            {SOFTWARE_LIST.length} VERIFIED VIDEO TOOLS · {site.lastUpdated}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div
            style={{
              fontSize: "62px",
              lineHeight: 1.08,
              fontWeight: 800,
              letterSpacing: "-0.03em",
              maxWidth: "980px",
              display: "flex",
              flexWrap: "wrap",
            }}
          >
            Best Video Editing Software Compared Side by Side
          </div>
          <div
            style={{
              fontSize: "26px",
              lineHeight: 1.4,
              color: "#4B5162",
              maxWidth: "920px",
            }}
          >
            Real free 4K export limits, watermark rules, OS support, AI quotas,
            and 3-year total cost — verified without trial bait-and-switch.
          </div>
        </div>

        <div style={{ display: "flex", gap: "16px" }}>
          {[
            "4K 60fps · 0 Watermark",
            "Permanent Free vs Trial",
            "Head-to-Head Matchups",
            "videomotif.com",
          ].map((pill) => (
            <div
              key={pill}
              style={{
                padding: "10px 20px",
                borderRadius: "12px",
                border: "1px solid #E4E6EC",
                backgroundColor: "#FFFFFF",
                fontSize: "18px",
                fontWeight: 600,
                color: "#1F232D",
              }}
            >
              {pill}
            </div>
          ))}
        </div>
      </div>
    ),
    { ...size },
  );
}
