import Link from "next/link";

export const metadata = { title: "Offline — NOVIQ" };

export default function OfflinePage() {
  return (
    <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 24, color: "#e8f3fb", background: "#071622", textAlign: "center" }}>
      <section style={{ maxWidth: 420 }}>
        <p style={{ color: "#2ad7b8", letterSpacing: ".18em", fontWeight: 700 }}>NOVIQ</p>
        <h1 style={{ margin: "18px 0 10px", fontSize: 30 }}>You’re offline</h1>
        <p style={{ color: "#90a9bb", lineHeight: 1.7 }}>Connect to the internet to continue your conversations. NOVIQ does not store private chats for offline access on this device.</p>
        <Link href="/" style={{ display: "inline-block", marginTop: 24, padding: "12px 20px", borderRadius: 12, background: "#2ad7b8", color: "#071622", textDecoration: "none", fontWeight: 700 }}>Try again</Link>
      </section>
    </main>
  );
}
