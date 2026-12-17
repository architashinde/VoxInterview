export type InterviewTypePreset = {
  id: string;
  title: string;
  role: string;
  type: "Technical" | "Behavioral" | "Mixed";
  level: string;
  techstack: string[];
  amount: number;
  description: string;
  bullets: string[];
};

// Interview categories aligned with Archita's resume skills + project bullets.
export const interviewTypePresets: InterviewTypePreset[] = [
  {
    id: "frontend",
    title: "Frontend Developer",
    role: "Frontend Developer",
    type: "Technical",
    level: "Junior",
    techstack: ["React", "Next.js", "TypeScript", "Tailwind CSS"],
    amount: 5,
    description: "UI building, React/Next.js, and responsive design.",
    bullets: [
      "React, Next.js, Tailwind CSS",
      "TypeScript and component architecture",
      "Responsive UI across screen sizes",
    ],
  },
  {
    id: "backend",
    title: "Backend Developer",
    role: "Backend Developer",
    type: "Technical",
    level: "Junior",
    techstack: ["Node.js", "Express", "REST APIs", "MongoDB"],
    amount: 5,
    description: "APIs, Node.js services, and data modeling.",
    bullets: [
      "Node.js and REST APIs",
      "MongoDB / PostgreSQL",
      "Auth and secure data handling",
    ],
  },
  {
    id: "fullstack",
    title: "Full-Stack Developer",
    role: "Full Stack Developer",
    type: "Mixed",
    level: "Junior",
    techstack: ["React", "Next.js", "Node.js", "Firebase"],
    amount: 6,
    description: "End-to-end web apps across frontend and backend.",
    bullets: [
      "End-to-end web applications",
      "React + Node.js workflows",
      "Deployed product ownership",
    ],
  },
  {
    id: "ai-llm",
    title: "AI / LLM Integration",
    role: "AI Application Developer",
    type: "Technical",
    level: "Junior",
    techstack: ["Next.js", "Gemini API", "Vapi AI", "Prompt Engineering"],
    amount: 5,
    description: "Voice AI, Gemini, and prompt-driven product flows.",
    bullets: [
      "Real-time voice AI with Vapi",
      "Gemini / LLM API integration",
      "Prompt engineering for product flows",
    ],
  },
  {
    id: "behavioral",
    title: "Behavioral Interview",
    role: "Software Engineer",
    type: "Behavioral",
    level: "Junior",
    techstack: ["Communication", "Teamwork", "Problem Solving"],
    amount: 5,
    description: "Teamwork, mentoring, and delivery under deadlines.",
    bullets: [
      "Coordinating teams under deadlines",
      "Mentoring peers on debugging and Git",
      "Clear communication and ownership",
    ],
  },
];

export function getInterviewTypePreset(id: string) {
  return interviewTypePresets.find((preset) => preset.id === id) ?? null;
}