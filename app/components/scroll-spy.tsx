"use client";

import { useEffect } from "react";

export default function ScrollSpy() {
  useEffect(() => {
    const navLinks = Array.from(
      document.querySelectorAll<HTMLAnchorElement>("nav ul li a[href^='#']")
    );
    const navIds = new Set(
      navLinks
        .map((link) => link.getAttribute("href")?.slice(1) || "")
        .filter(Boolean)
    );
    const sections = Array.from(
      document.querySelectorAll<HTMLElement>("main section[id]")
    ).filter((section) => navIds.has(section.id));

    if (sections.length === 0 || navLinks.length === 0) return;

    const setActiveSection = (id: string) => {
      navLinks.forEach((link) => {
        const isActive = link.getAttribute("href") === `#${id}`;
        link.classList.toggle("active", isActive);
        if (isActive) {
          link.setAttribute("aria-current", "location");
        } else {
          link.removeAttribute("aria-current");
        }
      });
    };

    setActiveSection(sections[0].id);

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) => a.boundingClientRect.top - b.boundingClientRect.top
          );

        if (visible.length > 0) {
          setActiveSection(visible[0].target.id);
        }
      },
      {
        rootMargin: "-20% 0px -65% 0px",
        threshold: 0,
      }
    );

    sections.forEach((section) => observer.observe(section));

    const handleBottomScroll = () => {
      const atBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 40;
      if (atBottom) {
        setActiveSection(sections[sections.length - 1].id);
      }
    };

    window.addEventListener("scroll", handleBottomScroll, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", handleBottomScroll);
    };
  }, []);

  return null;
}
