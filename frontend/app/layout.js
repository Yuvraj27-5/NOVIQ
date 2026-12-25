import "./globals.css";
import ServiceWorkerRegister from "@/components/ServiceWorkerRegister";

export const metadata = {
  title: "NOVIQ — Your AI Personal Assistant",
  description: "NOVIQ is your AI personal assistant for conversations, documents, research, and everyday thinking.",
  manifest: "/manifest.webmanifest",
  applicationName: "NOVIQ",
  appleWebApp: { capable: true, statusBarStyle: "black-translucent", title: "NOVIQ" },
  icons: {
    icon: [{ url: "/favicon.svg", type: "image/svg+xml" }, { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
    apple: "/icons/icon-192.png",
  },
};

export const viewport = {
  themeColor: "#071622",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body suppressHydrationWarning><ServiceWorkerRegister />{children}</body>
    </html>
  );
}
