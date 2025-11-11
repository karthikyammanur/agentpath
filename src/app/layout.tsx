import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { SessionProvider } from "@/components/providers/SessionProvider";
import { ToastProvider } from "@/components/ToastProvider";
import ConditionalNavbar from "@/components/ConditionalNavbar";
import "./globals.css";

// Configure Inter font
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
  preload: true,
});

// Configure JetBrains Mono font
const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
  preload: true,
});

export const metadata: Metadata = {
  title: {
    default: "AgentFlow - Deploy AI Agents",
    template: "%s | AgentFlow",
  },
  description: "A platform for deploying and managing AI agents. Built by Karthik Yammanur.",
  keywords: [
    "AI agents",
    "deployment",
    "artificial intelligence",
    "automation",
    "agent platform",
  ],
  authors: [{ name: "Karthik Yammanur" }],
  creator: "Karthik Yammanur",
  publisher: "Karthik Yammanur",
  metadataBase: new URL("https://agentflow.ai"),
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://agentflow.ai",
    title: "AgentFlow - Deploy AI Agents",
    description: "A platform for deploying and managing AI agents. Built by Karthik Yammanur.",
    siteName: "AgentFlow",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "AgentFlow - AI Agent Deployment Platform",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "AgentFlow - Deploy AI Agents",
    description: "A platform for deploying and managing AI agents. Built by Karthik Yammanur.",
    images: ["/og-image.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  verification: {
    // Add verification tokens here when available
    // google: 'your-google-verification-token',
    // yandex: 'your-yandex-verification-token',
  },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/icon.svg', type: 'image/svg+xml' },
    ],
    apple: [
      { url: '/icon.svg', sizes: '180x180', type: 'image/svg+xml' },
    ],
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#3b82f6" },
    { media: "(prefers-color-scheme: dark)", color: "#1d4ed8" },
  ],
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await getServerSession(authOptions);
  
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="manifest" href="/manifest.json" />
      </head>
      <body
        className={`${inter.variable} ${jetbrainsMono.variable} font-sans antialiased bg-background text-foreground`}
        suppressHydrationWarning
      >
        <SessionProvider session={session}>
          <ToastProvider>
            <div className="relative min-h-screen flex flex-col">
              <ConditionalNavbar />
              <div className="flex-1">
                {children}
              </div>
            </div>
          </ToastProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
