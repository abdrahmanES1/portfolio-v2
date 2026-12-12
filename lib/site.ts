export const SITE_URL = "https://abderrahman-essebyity.vercel.app";
export const SITE_NAME = "Abderrahman ES-SEBYITY";
export const AUTHOR_EMAIL = "abderrahman.essebyity@gmail.com";

export const SOCIALS = {
  linkedin: "https://www.linkedin.com/in/abderrahman-essebyity/",
  github: "https://github.com/abdrahmanES1",
} as const;

export const SOCIAL_LINKS = [SOCIALS.linkedin, SOCIALS.github];

export const RESUMES = {
  swe: {
    label: "Software Engineering Résumé",
    href: "/resume-SWE.pdf",
  },
  dataScience: {
    label: "Data Science & AI Résumé",
    href: "/resume-Data_Science.pdf",
  },
} as const;
