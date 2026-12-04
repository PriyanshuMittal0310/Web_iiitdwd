import Footer from "@/components/layout/footer";
import Header from "@/components/layout/header";
import type { Metadata } from "next";
import Analytics from "./analytics";
import "./globals.css";
import KBarProvider from "./providers/kbar";
import { LanguageProvider } from "@/i18n/language-provider";

export const metadata: Metadata = {
  title: {
    template: "%s | IIIT Dharwad",
    default: "IIIT Dharwad",
  },
  description: "IIIT Dharwad",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="font-grotesk flex flex-col relative w-full overflow-x-hidden">
        <LanguageProvider>
          <KBarProvider>
            <Header />
            {children}
            <Footer />
          </KBarProvider>
        </LanguageProvider>
        <Analytics />
      </body>
    </html>
  );
}
