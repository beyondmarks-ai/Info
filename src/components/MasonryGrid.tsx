"use client";

import Masonry from "react-masonry-css";
import Image from "next/image";
import { motion } from "framer-motion";
import type { Infographic } from "@/types";

// Fewer columns = larger cards. Full-width grid, no empty side space.
const breakpointColumns = {
  default: 5,
  1536: 5,
  1280: 4,
  1024: 3,
  768: 2,
  640: 2,
  0: 1,
};

interface MasonryGridProps {
  items: Infographic[];
  onSelect: (item: Infographic) => void;
}

export function MasonryGrid({ items, onSelect }: MasonryGridProps) {
  return (
    <Masonry
      breakpointCols={breakpointColumns}
      className="masonry-grid w-full px-4 sm:px-6 lg:px-8 xl:px-10"
      columnClassName="masonry-grid_column"
    >
      {items.map((item, index) => (
        <motion.article
          key={item.id}
          className="relative cursor-pointer overflow-hidden rounded-xl bg-surface-elevated focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface origin-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: index * 0.04 }}
          whileHover={{
            scale: 1.03,
            zIndex: 10,
            boxShadow: "0 24px 48px -12px rgba(0,0,0,0.5), 0 0 0 1px rgba(20,184,166,0.12)",
            transition: { type: "spring", stiffness: 400, damping: 25 },
          }}
          whileTap={{ scale: 0.99 }}
          onClick={() => onSelect(item)}
        >
          {/* 16:9 landscape card */}
          <div className="relative aspect-video w-full overflow-hidden">
            <Image
              src={item.imageUrl}
              alt={item.title}
              width={item.imageWidth}
              height={item.imageHeight}
              sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, (max-width: 1024px) 33vw, (max-width: 1280px) 25vw, 20vw"
              className="absolute inset-0 h-full w-full object-cover object-center"
              unoptimized={item.imageUrl.includes("picsum") || item.imageUrl.startsWith("data:")}
            />
          </div>
          <div className="p-4 sm:p-5">
            <h3 className="font-heading text-base sm:text-lg font-semibold text-text-primary line-clamp-2">
              {item.title}
            </h3>
          </div>
        </motion.article>
      ))}
    </Masonry>
  );
}
