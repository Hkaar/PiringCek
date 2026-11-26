import type { Metadata, Viewport } from "next";
import "@fontsource-variable/plus-jakarta-sans";
import "./globals.css";
import { StoreProvider } from "@/lib/store";

export const metadata: Metadata = {
  title: {
    default: "PiringCek: data sisa makanan MBG dari satu foto",
    template: "%s · PiringCek",
  },
  description:
    "PiringCek membaca sisa makanan di tiap sekat ompreng dari satu foto, menghitungnya dalam kilogram dan gizi yang terbuang, lalu menyusun rekap data sesuai Peraturan BGN No. 1/2026 Pasal 6.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f3f4f1" },
    { media: "(prefers-color-scheme: dark)", color: "#0f1411" },
  ],
};

const themeScript = `try{var t=localStorage.getItem("piringcek:theme");if(t==="dark"||(!t&&matchMedia("(prefers-color-scheme: dark)").matches))document.documentElement.classList.add("dark")}catch(e){}`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}
