import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { cn } from "@/lib/utils";
import { siteConfig } from "@/lib/site";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Toaster } from "@/components/ui/toaster";
import { OrganizationJsonLd } from "@/components/seo/json-ld";
import { LanguageProvider } from "@/lib/i18n/language-context";
import { MotionProvider } from "@/components/providers/motion-provider";
import { getLangFromCookie } from "@/lib/i18n/lang-cookie";

// The Latin and Urdu subsets ship with the application, including during offline builds.
const fontDisplay = localFont({
  src: "../../node_modules/@fontsource-variable/bodoni-moda/files/bodoni-moda-latin-wght-normal.woff2",
  weight: "400 900",
  variable: "--font-display",
  display: "swap",
});

const fontBody = localFont({
  src: "../../node_modules/@fontsource-variable/jost/files/jost-latin-wght-normal.woff2",
  weight: "100 900",
  variable: "--font-body",
  display: "swap",
});

const fontUrduDisplay = localFont({
  src: "../../node_modules/@fontsource/gulzar/files/gulzar-arabic-400-normal.woff2",
  weight: "400",
  variable: "--font-urdu-display",
  display: "swap",
  adjustFontFallback: false,
  preload: false,
});

const fontUrduBody = localFont({
  src: "../../node_modules/@fontsource-variable/noto-naskh-arabic/files/noto-naskh-arabic-arabic-wght-normal.woff2",
  weight: "400 700",
  variable: "--font-urdu-body",
  display: "swap",
  adjustFontFallback: false,
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: `${siteConfig.name} — Gold Jewellers in Multan`,
    template: `%s — ${siteConfig.name}`,
  },
  description: siteConfig.description,
  keywords: [...siteConfig.keywords],
  openGraph: {
    type: "website",
    locale: siteConfig.locale,
    url: siteConfig.url,
    siteName: siteConfig.name,
    title: `${siteConfig.name} — Gold Jewellers in Multan`,
    description: siteConfig.description,
    images: [
      {
        url: siteConfig.shareImage,
        alt: `${siteConfig.name} — handcrafted gold jewellery`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.name,
    description: siteConfig.description,
    images: {
      url: siteConfig.shareImage,
      alt: `${siteConfig.name} — handcrafted gold jewellery`,
    },
  },
  robots: { index: true, follow: true },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const lang = await getLangFromCookie()
  const isUr = lang === 'ur'

  return (
    <html lang={lang} dir={isUr ? 'rtl' : 'ltr'} className={cn('dark', isUr && 'lang-ur')}>
      <head>
        <OrganizationJsonLd />
      </head>
      <body
        className={cn(
          "min-h-screen bg-background font-body antialiased",
          fontBody.variable,
          fontDisplay.variable,
          fontUrduDisplay.variable,
          fontUrduBody.variable
        )}
      >
        <MotionProvider><LanguageProvider initialLang={lang}>
          <div className="relative flex min-h-screen flex-col">
            <Header />
            <main id="main-content" tabIndex={-1} className="min-w-0 flex-1 focus:outline-none">{children}</main>
            <Footer />
          </div>
          <Toaster />
        </LanguageProvider></MotionProvider>
      </body>
    </html>
  );
}
