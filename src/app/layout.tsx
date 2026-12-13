import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { loaderHtml } from "@/lib/loader";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: "Niyonsaba Emery | Software Developer | Web & Mobile Application Developer",
  description: "Portfolio of Niyonsaba Emery, a software development student in Rwanda building web and mobile apps.",
  manifest: "/manifest.webmanifest",
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#0a0a0b" };

const themeScript = `try{if(sessionStorage.getItem("seen"))document.documentElement.classList.add("seen");sessionStorage.setItem("seen","1")}catch(e){}try{if(localStorage.getItem("theme")==="light")document.documentElement.dataset.theme="light"}catch(e){}`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preload" href="/fonts/anton-latin-400-normal.woff2" as="font" type="font/woff2" crossOrigin="" />
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body suppressHydrationWarning>
        <div style={{ display: "contents" }} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: loaderHtml }} />
        {children}
      </body>
    </html>
  );
}
