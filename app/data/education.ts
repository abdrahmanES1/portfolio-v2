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
}

export const education: Education[] = [
  {
    id: "edu-msc-safi-2024",
    degree: "Master’s in Data Science and Analytics",
    school: "Polydisciplinary Faculty of Safi - Cadi Ayyad University",
    period: "Oct 2024 - July 2026",
    description:
      "Specialized in predictive modeling, computer vision, Generative AI, and multilingual agentic retrieval architectures.",
  },
  {
    id: "edu-bsc-essaouira-2023",
    degree: "Bachelor's Degree in Computer Software Engineering",
    school: "Higher School of Technology of Essaouira - Cadi Ayyad University",
    period: "Oct 2023 – July 2024",
  },
];

export const certifications: Certification[] = [
  {
    id: "cert-meta-fullstack-2023",
    title: "Meta Full-Stack Engineer Certificate",
    issuer: "Meta",
    issued: "Issued Apr 2023",
  },
  {
    id: "cert-meta-frontend-2023",
    title: "Meta Front-End Developer Specialization",
    issuer: "Meta",
    issued: "Issued Mar 2023",
    credentialId: "MFXWW7CD5ZPX",
  },
  {
    id: "cert-meta-backend-2023",
    title: "Meta Back-End Developer Specialization",
    issuer: "Meta",
    issued: "Issued Mar 2023",
    credentialId: "STX5V7EL6JTU",
  },
  {
    id: "cert-freecodecamp-rwd-2021",
    title: "Responsive Web Design",
    issuer: "freeCodeCamp",
    issued: "Issued Jan 2021",
  },
];
