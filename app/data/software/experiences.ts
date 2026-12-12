import { Experience } from "@/types";

export const experiences: Experience[] = [
  {
    id: "exp-ipt-2024",
    period: "Apr 2024 – Sep 2024",
    position: "Frontend Developer",
    place: "Integral Progress Technology",
    location: "Marrakesh, Morocco · On-site (Intern → Full-time)",
    description: [
      "Built dynamic pages for the Quality Management module of an ERP system using React, TypeScript, Tailwind CSS, and Mantine (Apr–May internship, Jun–Sep full-time).",
      "Spearheaded the development of responsive web applications and reusable components, improving performance, user experience, and future code efficiency.",
      "Collaborated with cross-functional teams to translate complex requirements into maintainable code, integrated REST APIs, and managed global state with Redux Toolkit.",
    ],
    technologies: [
      "React",
      "TypeScript",
      "Redux Toolkit",
      "Tailwind CSS",
      "Mantine",
      "REST APIs",
      "Git",
    ],
    category: "Software",
  },
  {
    id: "exp-fsjes-2022",
    period: "Nov 2022 – Dec 2022",
    position: "Full-Stack Developer",
    place: "FSJES MARRAKECH",
    location: "Internship · Marrakesh, Morocco · On-site",
    description: [
      "Built a full-stack web application enabling students to track the status of their diploma requests in real time using Django REST Framework and React.",
      "Designed REST endpoints to expose diploma status and student records with a unique-reference numbering system to locate each diploma.",
      "Delivered a responsive React interface so students could check their diploma progress without contacting administration.",
    ],
    technologies: [
      "Python",
      "Django",
      "Django REST Framework",
      "React",
      "REST APIs",
      "Git",
    ],
    category: "Software",
  },
  {
    id: "exp-pixelleads-2022",
    period: "Mar 2022 – Apr 2022",
    position: "Web Developer",
    place: "PIXELLEADS",
    location: "Internship · Marrakesh, Morocco",
    description: [
      "Designed and developed a comprehensive blog management system for streamlined content creation and categorization.",
      "Built RESTful APIs using Node.js and MongoDB, facilitating real-time data flow and updates.",
      "Ensured full responsiveness, cross-browser compatibility, and integrated authentication with role-based access control (RBAC).",
    ],
    technologies: [
      "JavaScript",
      "React",
      "Node.js",
      "MongoDB",
      "RBAC / JWT",
      "Git",
    ],
    category: "Software",
  },
];
