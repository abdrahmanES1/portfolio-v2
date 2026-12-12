export interface Education {
  id: string;
  degree: string;
  school: string;
  period: string;
  description?: string;
}

export interface Certification {
  id: string;
  title: string;
  issuer: string;
  issued: string;
  credentialId?: string;
  credentialUrl?: string;
}

export const education: Education[] = [
  {
    id: "edu-msc-safi-2024",
    degree: "Master's Degree, Data Science and Analytics",
    school: "Université Cadi Ayyad (Polydisciplinary Faculty of Safi)",
    period: "Oct 2024 – Jul 2026",
    description:
      "Inaugural Master SDA cohort (Class of 2026). Master's thesis on Agentic RAG with Small Language Models for multilingual Moroccan public services, supervised by Prof. Soufiane Hourri, PhD, HDR.",
  },
  {
    id: "edu-bsc-essaouira-2023",
    degree: "Bachelor's Degree, Computer Software Engineering",
    school: "Higher School of Technology of Essaouira - Cadi Ayyad University",
    period: "Oct 2023 – Jun 2024",
  },
];

export const certifications: Certification[] = [
  {
    id: "cert-meta-fullstack-2023",
    title: "Meta Full-Stack Engineer Certificate",
    issuer: "Meta",
    issued: "Issued Apr 2023",
    credentialUrl: "https://www.credly.com/go/4UmENWYI",
  },
  {
    id: "cert-meta-frontend-2023",
    title: "Meta Front-End Developer Specialization",
    issuer: "Meta",
    issued: "Issued Mar 2023",
    credentialId: "MFXWW7CD5ZPX",
    credentialUrl:
      "https://www.coursera.org/account/accomplishments/specialization/certificate/MFXWW7CD5ZPX",
  },
  {
    id: "cert-meta-backend-2023",
    title: "Meta Back-End Developer Specialization",
    issuer: "Meta",
    issued: "Issued Mar 2023",
    credentialId: "STX5V7EL6JTU",
    credentialUrl:
      "https://www.coursera.org/account/accomplishments/specialization/certificate/STX5V7EL6JTU",
  },
  {
    id: "cert-freecodecamp-rwd-2021",
    title: "Responsive Web Design",
    issuer: "freeCodeCamp",
    issued: "Issued Jan 2021",
    credentialUrl:
      "https://freecodecamp.org/certification/abderrahman/responsive-web-design",
  },
];
