import React from "react";
import Link from "next/link";

function Footer() {
  return (
    <footer className="max-w-md pb-16 text-sm text-slate-400 sm:pb-0">
      <p>
        Built by Abderrahman ES-SEBYITY with{" "}
        <a
          href="https://nextjs.org/"
          className="font-medium text-slate-300 hover:text-teal-300 focus-visible:text-teal-300"
          target="_blank"
          rel="noreferrer noopener"
          aria-label="Next.js (opens in a new tab)"
        >
          Next.js
        </a>{" "}
        and{" "}
        <a
          href="https://tailwindcss.com/"
          className="font-medium text-slate-300 hover:text-teal-300 focus-visible:text-teal-300"
          target="_blank"
          rel="noreferrer noopener"
          aria-label="Tailwind CSS (opens in a new tab)"
        >
          Tailwind CSS
        </a>
        , deployed on{" "}
        <a
          href="https://vercel.com/"
          className="font-medium text-slate-300 hover:text-teal-300 focus-visible:text-teal-300"
          target="_blank"
          rel="noreferrer noopener"
          aria-label="Vercel (opens in a new tab)"
        >
          Vercel
        </a>
        . Set in the{" "}
        <a
          href="https://rsms.me/inter/"
          className="font-medium text-slate-300 hover:text-teal-300 focus-visible:text-teal-300"
          target="_blank"
          rel="noreferrer noopener"
          aria-label="Inter (opens in a new tab)"
        >
          Inter
        </a>{" "}
        typeface.
      </p>
      <div className="mt-3 flex items-center gap-4 text-xs text-slate-400">
        <Link href="/blog" className="hover:text-teal-300 transition-colors">
          Technical Blog
        </Link>
        <span className="text-slate-600" aria-hidden="true">
          &bull;
        </span>
        <a
          href="/feed.xml"
          target="_blank"
          rel="noopener noreferrer"
          className="hover:text-teal-300 transition-colors"
        >
          RSS Feed
        </a>
      </div>
    </footer>
  );
}

export default Footer;
