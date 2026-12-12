import { Project } from "@/types";

export const projects: Project[] = [
  {
    id: "proj-magic-ui",
    title: "Magic UI — Open Source Contribution",
    period: "May 2024 – Present",
    summary:
      "Open-source contributions to Magic UI (21.5k★): new React/Tailwind components, project-wide linting system, and comprehensive installation documentation.",
    metrics: ["21.5k★ Open Source"],
    description: [
      "Integrated new components, enhancing the functionality and usability of the Magic UI library.",
      "Developed and maintained a linting system to ensure code quality and consistency across the project.",
      "Authored comprehensive installation documentation, improving the onboarding process for new users and developers.",
    ],
    technologies: ["React", "Next.js", "Shadcn UI", "Tailwind CSS", "Git"],
    imageUrl:
      "https://res.cloudinary.com/abdrahmanes/image/upload/c_fit,q_auto:eco,w_539/v1714469615/Portfolio-v2/magicui.jpg",
    url: "https://github.com/magicuidesign/magicui",
    category: "Software",
  },
  {
    id: "proj-estequiz",
    title: "EsteQuiz : University Exam Platform",
    period: "Jan 2024 – Feb 2024",
    featured: true,
    summary:
      "Full-stack university exam platform with timed student assessments, automated grading workflows, and instructor administration.",
    metrics: ["Full-Stack Exam Platform", "Role-Based Admin"],
    description: [
      "Developed a comprehensive exam platform.",
      "Designed with a user-friendly interface for seamless student experience.",
      "Empowered teachers with advanced administrative capabilities for efficient exam management.",
    ],
    technologies: [
      "React",
      "Node.js",
      "Express",
      "MongoDB",
      "Zustand",
      "Git",
      "Chakra UI",
      "JWT",
    ],
    imageUrl:
      "https://res.cloudinary.com/abdrahmanes/image/upload/c_fit,q_auto:eco,w_539/v1714469615/Portfolio-v2/EsteQuiz_q1xh17.webp",

    url: "https://quiz-este.vercel.app/",
    collaborators: ["Ayoub"],
    category: "Software",
  },
  {
    id: "proj-express-api-initializer",
    title: "Express API Initializer : npm package",
    period: "Nov 2023",
    description:
      "Tool designed to streamline the process of generating Express.js applications",
    technologies: ["Commander", "TypeScript", "Node.js"],
    imageUrl:
      "https://res.cloudinary.com/abdrahmanes/image/upload/c_fit,q_auto:eco,w_539/v1714471095/npm-icon_bb8deu.webp",
    url: "https://www.npmjs.com/package/express-api-initializer",
    category: "Software",
  },
  {
    id: "proj-find-your-pet",
    title: "Find Your Pet Platform",
    period: "Mar 2023 – Apr 2023",
    summary:
      "Full-stack web platform helping reunite lost or adoptable pets with their families.",
    description: [
      "Designed and developed a 'Find Your Pet' web platform helping reunite lost or adoptable animals with their families.",
      "Built RESTful backend APIs with Django, Django REST Framework, PostgreSQL, and JWT authentication paired with a React.js and Tailwind CSS frontend.",
    ],
    technologies: [
      "React.js",
      "Tailwind CSS",
      "Django",
      "Django REST Framework",
      "PostgreSQL",
      "JWT",
    ],
    imageUrl: "",
    url: "",
    category: "Software",
  },
  {
    id: "proj-e-student-rent",
    title: "E Student Rent",
    period: "May 2022 – Jun 2022",
    description: [
      "Full-stack student housing marketplace built with Next.js, React, Tailwind CSS, and Node.js/Express.",
      "Supports property listing creation, city and university filtering, and student rental discovery.",
    ],
    technologies: [
      "React.js",
      "Next.js",
      "Tailwind CSS",
      "Node.js",
      "Express.js",
    ],
    imageUrl:
      "https://res.cloudinary.com/abdrahmanes/image/upload/c_fit,q_auto:eco,w_539/v1714469320/Portfolio-v2/e-student-rent_alzywp.webp",
    url: "https://e-student-rent.vercel.app/",
    collaborators: ["Saad"],
    category: "Software",
  },
];
