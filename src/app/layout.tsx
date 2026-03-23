import type { Metadata } from "next";
import "./globals.css";
import "@fontsource/jetbrains-mono/400.css";
import "@fontsource/jetbrains-mono/500.css";
import "@fontsource/jetbrains-mono/600.css";
import "@fontsource/instrument-serif/400.css";
import "@fontsource/syne/400.css";
import "@fontsource/syne/500.css";
import "@fontsource/syne/600.css";
import "@fontsource/syne/700.css";
import { Providers } from "@/components/providers";
import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";

export const metadata: Metadata = {
  title: "Kalshi Trading Dashboard",
  description: "Real-time Kalshi trading positions, orders, and analytics",
  icons: {
    icon: [
      {
        url: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>📊</text></svg>",
        type: "image/svg+xml",
      },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="antialiased bg-noir-950 text-noir-100 min-h-screen">
        <Providers>
          {/* Sidebar - fixed left, z-50 */}
          <Sidebar />

          {/* Main content wrapper - offset for sidebar */}
          <div className="pl-[72px] min-h-screen">
            {/* Header - fixed top, z-40 */}
            <Header />

            {/* Page content - offset for header */}
            <main className="pt-16 min-h-[calc(100vh-64px)]">
              <div className="p-6 lg:p-8">
                {children}
              </div>
            </main>
          </div>
        </Providers>
      </body>
    </html>
  );
}
