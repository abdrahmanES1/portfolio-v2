import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Analytics } from "@vercel/analytics/react";
import { AUTHOR_EMAIL, SITE_NAME, SITE_URL, SOCIAL_LINKS } from "@/lib/site";
import { getAllPosts } from "@/lib/blog";
import { education, skills } from "@/app/data";
import { PROFILE } from "@/app/data/profile";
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
    default: `${SITE_NAME} | AI/ML & Full-Stack Engineer`,
    template: `%s | ${SITE_NAME}`,
  },
  description:
    "Portfolio of Abderrahman ES-SEBYITY, an AI/ML & Full-Stack Engineer specializing in LLM Fine-Tuning (QLoRA), Agentic RAG, Generative AI, Python, PyTorch, React, and FastAPI.",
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
    title: `${SITE_NAME} | AI/ML & Full-Stack Engineer`,
    description:
      "Building production AI systems end-to-end—from QLoRA fine-tuning and Agentic RAG to full-stack web applications.",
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
    title: "Abderrahman ES-SEBYITY | AI/ML & Full-Stack Engineer",
    description:
      "AI/ML & Full-Stack Engineer · LLM Fine-Tuning (QLoRA) · RAG · Python · PyTorch · React · FastAPI.",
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
  const alumniSchools = Array.from(
    new Set(
      education
        .filter((e) => !e.school.toLowerCase().includes("coursera"))
        .map((e) => e.school)
    )
  );
  const knowsAboutList = skills.flatMap((category) => category.skills);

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
                  jobTitle: ["AI/ML Engineer", "Full-Stack Engineer", "Data Scientist"],
                  alumniOf: alumniSchools.map((name) => ({
                    "@type": "CollegeOrUniversity",
                    name,
                  })),
                  knowsAbout: knowsAboutList,
                  makesOffer: PROFILE.services.map((service) => ({
                    "@type": "Offer",
                    itemOffered: {
                      "@type": "Service",
                      name: service.title,
                      description: service.description,
                    },
                  })),
                  sameAs: SOCIAL_LINKS,
                  description: PROFILE.sidebarSummary,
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
