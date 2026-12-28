import {
  Activity,
  Anvil,
  Box,
  CodeXml,
  Cross,
  Database,
  Heart,
  Landmark,
  Languages,
  Network,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";

// The icon and its color on each catalogue card. The card's line is the
// product's `task` in lib/site-data.ts, where search reads it.
export const productIcons: Record<string, { icon: LucideIcon; color: string }> = {
  "leben-in-deutschland": {
    icon: Landmark,
    color: "text-amber-800 dark:text-[#efbc77]",
  },
  fachsprachprufung: {
    icon: Activity,
    color: "text-teal-800 dark:text-[#89d2bb]",
  },
  hive: {
    icon: Box,
    color: "text-indigo-700 dark:text-[#b5b1ff]",
  },
  kenntnistrainer: {
    icon: Cross,
    color: "text-red-800 dark:text-[#f3a9a3]",
  },
  "developer-tools": {
    icon: CodeXml,
    color: "text-blue-800 dark:text-[#8ec5f9]",
  },
  amistio: {
    icon: Heart,
    color: "text-fuchsia-800 dark:text-[#e5a7d8]",
  },
  "edmx-tools": {
    icon: Database,
    color: "text-teal-800 dark:text-[#89d2bb]",
  },
  "azure-drawio-assets": {
    icon: Network,
    color: "text-blue-800 dark:text-[#8ec5f9]",
  },
  "azure-compliance-matrix": {
    icon: ShieldCheck,
    color: "text-indigo-700 dark:text-[#b5b1ff]",
  },
  light: {
    icon: Anvil,
    color: "text-amber-800 dark:text-[#efbc77]",
  },
  eszett: {
    icon: Languages,
    color: "text-fuchsia-800 dark:text-[#e5a7d8]",
  },
};
