"use client";

import { motion } from "framer-motion";
import type { Category, CategoryId } from "@/types";

interface FilterPillsProps {
  categories: Category[];
  activeCategory: CategoryId;
  onSelect: (id: CategoryId) => void;
}

export function FilterPills({ categories, activeCategory, onSelect }: FilterPillsProps) {
  return (
    <motion.nav
      className="flex flex-wrap justify-center gap-2 px-4 sm:px-6 py-3 sm:py-4 overflow-x-auto max-w-full"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4, delay: 0.2 }}
    >
      {categories.map((cat, i) => {
        const isActive = activeCategory === cat.id;
        return (
          <motion.button
            key={cat.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.25 + i * 0.03 }}
            onClick={() => onSelect(cat.id)}
            className={`
              rounded-full px-4 py-2.5 sm:px-5 font-body text-sm font-medium transition-colors shrink-0 min-h-[44px]
              ${isActive
                ? "bg-accent text-surface text-shadow-sm"
                : "bg-surface-elevated text-text-secondary hover:bg-surface-card hover:text-text-primary"
              }
            `}
          >
            {cat.label}
          </motion.button>
        );
      })}
    </motion.nav>
  );
}
