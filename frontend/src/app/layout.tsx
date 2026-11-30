import type { Metadata, Viewport } from "next";
import "@fontsource-variable/plus-jakarta-sans";
import "./globals.css";
import { StoreProvider } from "@/lib/store";
import { AuthProvider } from "@/lib/auth";
import { MotionProvider } from "@/components/motion";

export const metadata: Metadata = {
  title: {
    default: "PiringCek: simulasi pencatatan sisa makanan MBG per ompreng",
    template: "%s · PiringCek",
  },
  description:
    "Prototipe PiringCek: simulasi pencatatan sisa makanan MBG per sekat ompreng, lengkap dengan rekap kilogram dan daya terima. Memakai data contoh.",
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
        <MotionProvider>
          <AuthProvider>
            <StoreProvider>{children}</StoreProvider>
          </AuthProvider>
        </MotionProvider>
      </body>
    </html>
  );
}
