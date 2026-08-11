import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const canonicalUrl = "https://mailloteljuego.com";
const title = "Maíllot — Juego de carrera ciclista profesional";
const description = "Crea un ciclista, elige equipo y calendario, entrena y compite por puntos UCI en este juego gratuito de carrera profesional de ciclismo.";

export const metadata: Metadata = {
  metadataBase: new URL(canonicalUrl),
  title,
  description,
  applicationName: "Maíllot",
  keywords: ["juego de ciclismo", "manager ciclismo", "carrera ciclista", "UCI", "juego ciclismo online", "fantasy ciclismo"],
  alternates: { canonical: "/" },
  icons: { icon: "/favicon.svg" },
  openGraph: {
    type: "website", locale: "es_ES", url: canonicalUrl, siteName: "Maíllot",
    title, description, images: [{ url: "/og.png", width: 1731, height: 909, alt: "Maíllot, juego de carrera ciclista profesional" }],
  },
  twitter: { card: "summary_large_image", title, description, images: ["/og.png"] },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <head>
        <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify({
          "@context":"https://schema.org",
          "@type":["VideoGame","WebApplication"],
          name:"Maíllot",
          url:canonicalUrl,
          description,
          applicationCategory:"GameApplication",
          operatingSystem:"Cualquier navegador moderno",
          genre:["Ciclismo","Simulación deportiva","Gestión"],
          inLanguage:"es",
          offers:{"@type":"Offer",price:"0",priceCurrency:"EUR"},
        })}} />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
