import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";

import "./globals.css";
import Nav from "@/components/nav";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Ecometrics",
  icons: { icon: "/icon.svg" },
};

const themeInit = `
try {
  var s = JSON.parse(localStorage.getItem("theme-state") || "{}");
  var d = matchMedia("(prefers-color-scheme: dark)").matches;
  var mode = s.mode || "dark";
  if (mode === "dark" || (mode === "system" && d))
    document.documentElement.classList.add("dark");
  var hues = { ocean: 230, violet: 300, rose: 5, sunset: 50 };
  var h = s.paletteId === "custom" ? s.customHue : hues[s.paletteId];
  if (h !== undefined) {
    document.documentElement.setAttribute("data-tinted", "");
    document.documentElement.style.setProperty("--hue", h);
  }
} catch (e) {}
`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInit }} />
      </head>
      <body className="min-h-full flex flex-col">
        <Nav items={["home", "dashboard"]} />
        {children}
      </body>
    </html>
  );
}