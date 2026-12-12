import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Analytics } from "@vercel/analytics/react";
import { AUTHOR_EMAIL, SITE_NAME, SITE_URL, SOCIAL_LINKS } from "@/lib/site";
import { getAllPosts } from "@/lib/blog";
import CommandPalette from "@/app/components/command-palette";
const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});
const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-jetbrains-mono",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0c4a6e",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} | Full-Stack Developer & Data Scientist`,
    template: `%s | ${SITE_NAME}`,

  },
  description:
    "Portfolio of Abderrahman ES-SEBYITY, a Full-Stack Developer and Data Scientist specializing in React, Next.js, Python, Machine Learning, and Generative AI.",
  keywords: [
    "Abderrahman ES-SEBYITY",
    "Full-Stack Developer",
    "Data Scientist",
    "Software Engineer",
    "React",
    "Next.js",
    "Python",
    "Machine Learning",
    "Artificial Intelligence",
    "Generative AI",
    "LLM",
    "RAG",
    "Deep Learning",
    "Agentic RAG",
    "Arabic NLP",
    "Darija",
    "Hybrid Retrieval",
    "Web Development",
    "Portfolio",
  ],
  authors: {
    name: SITE_NAME,
    url: SOCIAL_LINKS[0],
  },
  creator: SITE_NAME,
  openGraph: {
    title: `${SITE_NAME} | Full-Stack Developer & Data Scientist`,
    description:
      "Bridging the gap between robust software engineering and advanced data science. Explore my projects in Web Development and AI.",
    url: SITE_URL,
    siteName: `${SITE_NAME} Portfolio`,
    locale: "en_US",
    type: "website",
  },
  verification: {
    google: "Fsq5faJJNRmDz1gQ1qOmg7lkYphlTbzlZHaJNCqyDRc"
  },
  twitter: {
    card: "summary_large_image",
    title: "Abderrahman ES-SEBYITY | Full-Stack Developer & Data Scientist",
    description:
      "Full-Stack Developer & Data Scientist. React, Next.js, Python, AI/ML.",
    creator: "@abdrahmanES1",
  },
  icons: {
    icon: ["/icons/favicon.ico"],
    apple: ["/icons/apple-touch-icon.png"],
    shortcut: ["/icons/apple-touch-icon.png"],
  },
  manifest: "/manifest.json",
  alternates: {
    canonical: "/",
    types: { "application/rss+xml": "/feed.xml" },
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
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const posts = await getAllPosts();

  return (
    <html
      lang="en"
      className={`scroll-smooth ${inter.variable} ${jetbrainsMono.variable}`}
      data-scroll-behavior="smooth"
    >
      <body className="bg-sky-900 font-sans leading-relaxed text-slate-400 antialiased selection:bg-teal-300 selection:text-teal-900">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@graph": [
                {
                  "@type": "Person",
                  "@id": `${SITE_URL}/#person`,
                  name: SITE_NAME,
                  url: SITE_URL,
                  email: `mailto:${AUTHOR_EMAIL}`,
                  jobTitle: ["Full-Stack Developer", "Data Scientist"],
                  alumniOf: [
                    {
                      "@type": "CollegeOrUniversity",
                      name: "Higher School of Technology of Essaouira - Cadi Ayyad University",
                    },
                    {
                      "@type": "CollegeOrUniversity",
                      name: "Polydisciplinary Faculty of Safi - Cadi Ayyad University",
                    },
                  ],
                  knowsAbout: [
                    "React",
                    "Next.js",
                    "Django",
                    "Node.js",
                    "Python",
                    "Machine Learning",
                    "Generative AI",
                    "RAG",
                    "Agentic RAG",
                    "Multilingual NLP",
                    "Arabic and Darija NLP",
                  ],
                  sameAs: SOCIAL_LINKS,
                  description:
                    "Full-Stack Developer and Data Scientist specializing in React, Next.js, Python, and AI/ML.",
                },
                {
                  "@type": "WebSite",
                  "@id": `${SITE_URL}/#website`,
                  url: SITE_URL,
                  name: "Abderrahman ES-SEBYITY Portfolio",
                  inLanguage: "en",
                  publisher: { "@id": `${SITE_URL}/#person` },
                },
              ],
            }),
          }}
        />
        {children}
        <CommandPalette posts={posts} />
        <Analytics />
      </body>
    </html>
  );
}
