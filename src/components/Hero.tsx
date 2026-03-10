"use client";

import { motion } from "framer-motion";

interface HeroProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
}

export function Hero({ searchQuery, onSearchChange }: HeroProps) {
  return (
    <motion.section
      className="relative flex flex-col items-center justify-center px-4 sm:px-6 pt-10 pb-8 sm:pt-16 sm:pb-12 md:pt-24 md:pb-16"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
    >
      <h1 className="font-heading text-3xl font-bold tracking-tight text-text-primary sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl text-center max-w-4xl mb-6 sm:mb-8">
        Complex Concepts.
        <br />
        <span className="text-accent">Visualized.</span>
      </h1>
      <motion.div
        className="w-full max-w-2xl mx-auto"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.15, ease: "easeOut" }}
      >
        <label htmlFor="search" className="sr-only">
          Search infographics
        </label>
        <input
          id="search"
          type="search"
          placeholder="Search infographics..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full rounded-full border border-surface-elevated bg-surface-elevated px-4 py-3 sm:px-6 sm:py-4 text-text-primary placeholder:text-text-secondary focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30 font-body text-base md:text-lg transition-colors min-h-[44px]"
          autoComplete="off"
        />
      </motion.div>
    </motion.section>
  );
}
