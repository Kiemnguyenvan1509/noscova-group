/* Global 404 for URLs outside a locale (e.g. /something-random). */
import Link from "next/link";
export default function GlobalNotFound() {
  return (
    <html lang="en">
      <body style={{ margin: 0, minHeight: "100vh", display: "grid", placeItems: "center", background: "#0C0E1B", color: "#F2EEE6", fontFamily: "Georgia, serif" }}>
        <div style={{ textAlign: "center" }}>
          <p style={{ fontSize: 96, margin: 0, color: "#CDBEA3" }}>404</p>
          <p style={{ fontFamily: "system-ui, sans-serif", color: "#A9ADBD" }}>Page not found</p>
          <Link href="/" style={{ color: "#CDBEA3", fontFamily: "system-ui, sans-serif" }}>NOSCOVA GROUP →</Link>
        </div>
      </body>
    </html>
  );
}
