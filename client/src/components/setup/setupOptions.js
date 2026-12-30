import { Users, Code, MessageCircle, Network } from "lucide-react";

export const INTERVIEW_TYPES = [
  {
    id: "Behavioral",
    title: "Behavioral",
    description:
      "Focus on past experiences, leadership, teamwork, and conflict resolution using the STAR method.",
    icon: Users,
  },
  {
    id: "Technical",
    title: "Technical",
    description:
      "Assess coding skills, technical knowledge, problem-solving, and domain-specific concepts.",
    icon: Code,
  },
  {
    id: "HR",
    title: "HR",
    description:
      "Focus on communication, career goals, workplace preferences, and culture-fit questions.",
    icon: MessageCircle,
  },
  {
    id: "System Design",
    title: "System Design",
    description:
      "Evaluate your ability to design scalable systems, make architectural decisions, and solve real-world engineering challenges.",
    icon: Network,
  },
];

export const QUESTION_COUNTS = [5, 10, 15];
