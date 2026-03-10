import type { Category } from "@/types";

// Only "All" by default; all other categories are added by users (stored in Firebase).
export const defaultCategories: Category[] = [
  { id: "all", label: "All" },
];
