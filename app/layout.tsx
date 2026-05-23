import type { Metadata, Viewport } from "next";
import { Inter, Outfit } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/contexts/AuthContext";
import { CartProvider } from "@/contexts/CartContext";
import { GuestCartProvider } from "@/contexts/GuestCartContext";
import { WishlistProvider } from "@/contexts/WishlistContext";
import { ToastProvider } from "@/contexts/ToastContext";
import { AddressProvider } from "@/contexts/AddressContext";
import Toast from "@/components/Toast";
import ActivationBanner from "@/components/ActivationBanner";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import PWARegister from "@/components/PWARegister";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});

export const metadata: Metadata = {
  title: "labetkm | Modern Shopping",
  description: "Experience the future of e-commerce.",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Labetkm",
  },
  formatDetection: {
    telephone: false,
  },
  other: {
    "mobile-web-app-capable": "yes",
  },
};

export const viewport: Viewport = {
  themeColor: "#0f766e",
  width: "device-width",
  initialScale: 1,
  minimumScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${outfit.variable}`}>
      <head>
        <link rel="apple-touch-icon" href="/icons/apple-touch-icon.svg" />
      </head>
      <body className="font-sans antialiased text-slate-900 bg-slate-50 selection:bg-brand-primary/20 selection:text-brand-primaryMd">
        <PWARegister />
        <AuthProvider>
          <GuestCartProvider>
            <ToastProvider>
              <CartProvider>
                <WishlistProvider>
                  <AddressProvider>
                    <ActivationBanner />
                    <Header />
                    <div className="flex flex-col min-h-screen">
                      {children}
                    </div>
                    <Footer />
                    <Toast />
                  </AddressProvider>
                </WishlistProvider>
              </CartProvider>
            </ToastProvider>
          </GuestCartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
