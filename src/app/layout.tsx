import "@fontsource-variable/anek-bangla/standard.css";
import "./globals.css";
import type { Metadata, Viewport } from "next";

export const metadata: Metadata = {
  title: { default: "Sipnook", template: "%s | Sipnook" },
  description: "Find a café nearby with the Wi-Fi, outlets, quiet and seating you need.",
};

export const viewport: Viewport = { themeColor: "#ffffff", viewportFit: "cover" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>
        {children}
      </body>
    </html>
  );
}
