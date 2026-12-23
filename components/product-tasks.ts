import {
  Activity,
  Box,
  CodeXml,
  Cross,
  Database,
  Heart,
  LampDesk,
  Landmark,
  Languages,
  Network,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";

// Short catalogue copy only. The full product record still powers search and details.
export const productTasks: Record<string, { icon: LucideIcon; color: string; task: string }> = {
  "leben-in-deutschland": {
    icon: Landmark,
    color: "text-amber-800 dark:text-[#efbc77]",
    task: "Practice official German citizenship test questions for free.",
  },
  fachsprachprufung: {
    icon: Activity,
    color: "text-teal-800 dark:text-[#89d2bb]",
    task: "Practice patient conversations and handovers in German.",
  },
  hive: {
    icon: Box,
    color: "text-indigo-700 dark:text-[#b5b1ff]",
    task: "Turn coding tasks into pull requests with AI.",
  },
  kenntnistrainer: {
    icon: Cross,
    color: "text-red-800 dark:text-[#f3a9a3]",
    task: "Practice clinical cases for Germany’s Kenntnisprüfung.",
  },
  "developer-tools": {
    icon: CodeXml,
    color: "text-blue-800 dark:text-[#8ec5f9]",
    task: "Format JSON, decode Base64, and generate UUIDs.",
  },
  amistio: {
    icon: Heart,
    color: "text-fuchsia-800 dark:text-[#e5a7d8]",
    task: "Create and send animated cards and invitations.",
  },
  "edmx-tools": {
    icon: Database,
    color: "text-teal-800 dark:text-[#89d2bb]",
    task: "Explore EDMX files and convert them to OpenAPI.",
  },
  "azure-drawio-assets": {
    icon: Network,
    color: "text-blue-800 dark:text-[#8ec5f9]",
    task: "Find Azure icons for your Draw.io diagrams.",
  },
  "azure-compliance-matrix": {
    icon: ShieldCheck,
    color: "text-indigo-700 dark:text-[#b5b1ff]",
    task: "Check which compliance standards cover Azure services.",
  },
  light: {
    icon: LampDesk,
    color: "text-amber-800 dark:text-[#efbc77]",
    task: "Explore plans for small AI models you can host.",
  },
  eszett: {
    icon: Languages,
    color: "text-fuchsia-800 dark:text-[#e5a7d8]",
    task: "Follow plans for an offline German tutor for your phone.",
  },
};
