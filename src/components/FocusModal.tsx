"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import type { Infographic } from "@/types";

interface FocusModalProps {
  item: Infographic | null;
  onClose: () => void;
}

export function FocusModal({ item, onClose }: FocusModalProps) {
  const [scale, setScale] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [showNotes, setShowNotes] = useState(false);
  const dragStart = useRef({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  const resetZoom = useCallback(() => {
    setScale(1);
    setPosition({ x: 0, y: 0 });
  }, []);

  useEffect(() => {
    if (!item) return;
    resetZoom();
    setShowNotes(false);
  }, [item?.id, resetZoom]);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [onClose]);

  useEffect(() => {
    if (item) {
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [item]);

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? -0.15 : 0.15;
    setScale((s) => Math.min(4, Math.max(0.5, s + delta)));
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0) return;
    setIsDragging(true);
    dragStart.current = { x: e.clientX - position.x, y: e.clientY - position.y };
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (!isDragging) return;
    setPosition({
      x: e.clientX - dragStart.current.x,
      y: e.clientY - dragStart.current.y,
    });
  };

  const handleMouseUp = () => setIsDragging(false);

  useEffect(() => {
    if (!isDragging) return;
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isDragging]);

  const handleDownload = () => {
    if (!item) return;
    const link = document.createElement("a");
    link.href = item.hdDownloadUrl || item.imageUrl;
    link.download = `${item.title.replace(/\s+/g, "-")}.png`;
    link.target = "_blank";
    link.rel = "noopener";
    link.click();
  };

  const handleShare = async () => {
    if (!item) return;
    const url = typeof window !== "undefined" ? window.location.href : "";
    const shareData = {
      title: item.title,
      text: item.title,
      url: `${url}?view=${item.id}`,
    };
    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          await navigator.clipboard.writeText(shareData.url);
        }
      }
    } else {
      await navigator.clipboard.writeText(shareData.url);
    }
  };

  if (!item) return null;

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50 flex flex-col bg-surface/95 backdrop-blur-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
      >
        {/* Top bar: close, title, actions — responsive */}
        <header className="flex shrink-0 flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4 px-4 py-3 border-b border-surface-elevated bg-surface">
          <div className="flex items-center justify-between gap-2 min-w-0">
            <button
              onClick={onClose}
              className="rounded-lg px-3 py-2.5 sm:px-4 font-body text-sm font-medium text-text-secondary hover:bg-surface-elevated hover:text-text-primary transition-colors shrink-0 min-h-[44px]"
              aria-label="Close"
            >
              Close
            </button>
            <h2 className="font-heading text-base sm:text-lg font-semibold text-text-primary truncate flex-1 text-center sm:min-w-0">
              {item.title}
            </h2>
          </div>
          <div className="flex flex-wrap items-center justify-end gap-2 sm:gap-2">
            {item.aboutConcept ? (
              <button
                onClick={() => setShowNotes((v) => !v)}
                className={`rounded-lg px-3 py-2.5 sm:px-4 font-body text-sm font-medium min-h-[44px] transition-colors ${
                  showNotes
                    ? "bg-accent text-surface hover:bg-accent-hover"
                    : "text-text-secondary hover:bg-surface-elevated hover:text-text-primary"
                }`}
              >
                {showNotes ? "Hide notes" : "Show notes"}
              </button>
            ) : null}
            <button
              onClick={resetZoom}
              className="rounded-lg px-3 py-2.5 sm:px-4 font-body text-sm text-text-secondary hover:bg-surface-elevated hover:text-text-primary transition-colors min-h-[44px]"
            >
              Reset zoom
            </button>
            <button
              onClick={handleDownload}
              className="rounded-lg bg-accent px-3 py-2.5 sm:px-4 font-body text-sm font-medium text-surface hover:bg-accent-hover transition-colors min-h-[44px]"
            >
              Download HD
            </button>
            <button
              onClick={handleShare}
              className="rounded-lg border border-surface-elevated px-3 py-2.5 sm:px-4 font-body text-sm text-text-primary hover:bg-surface-elevated transition-colors min-h-[44px]"
            >
              Share
            </button>
          </div>
        </header>

        {/* Content: image (full width on mobile; with sidebar on desktop) */}
        <div className="flex-1 flex min-h-0 relative">
          <div
            ref={containerRef}
            className="flex-1 min-w-0 overflow-hidden flex items-center justify-center cursor-grab active:cursor-grabbing"
            onWheel={handleWheel}
            onMouseDown={handleMouseDown}
            style={{ touchAction: "none" }}
          >
            <motion.div
              className="relative w-full h-full flex items-center justify-center"
              style={{
                transform: `translate(${position.x}px, ${position.y}px) scale(${scale})`,
              }}
              drag={false}
            >
              <Image
                src={item.imageUrl}
                alt={item.title}
                width={item.imageWidth}
                height={item.imageHeight}
                className="max-w-full max-h-full w-auto h-auto object-contain select-none pointer-events-none"
                draggable={false}
                unoptimized={item.imageUrl.includes("picsum") || item.imageUrl.startsWith("data:")}
                style={{ maxHeight: "calc(100vh - 56px)" }}
              />
            </motion.div>
          </div>

          {/* Desktop: notes as right sidebar (md and up) */}
          <AnimatePresence>
            {showNotes && item.aboutConcept ? (
              <motion.aside
                initial={{ width: 0, opacity: 0 }}
                animate={{ width: 360, opacity: 1 }}
                exit={{ width: 0, opacity: 0 }}
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
                className="notes-sidebar hidden md:flex shrink-0 flex-col overflow-hidden bg-surface border-l border-white/5 shadow-[-4px_0_24px_rgba(0,0,0,0.4)]"
              >
                <div className="flex items-center justify-between shrink-0 px-5 py-4 border-b border-white/10 bg-surface-elevated/80">
                  <span className="font-heading text-xs font-medium uppercase tracking-wider text-text-secondary">
                    About concept
                  </span>
                  <button
                    onClick={() => setShowNotes(false)}
                    className="rounded-lg p-2 text-text-secondary hover:bg-white/10 hover:text-text-primary transition-colors"
                    aria-label="Close notes"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
                <div className="notes-sidebar-content flex-1 overflow-y-auto overflow-x-hidden px-5 py-5 min-h-0">
                  <p className="font-body text-[15px] text-text-primary whitespace-pre-wrap leading-[1.65]">
                    {item.aboutConcept}
                  </p>
                </div>
              </motion.aside>
            ) : null}
          </AnimatePresence>
        </div>

        {/* Mobile: notes as bottom sheet (keeps image full and visible above) */}
        <AnimatePresence>
          {showNotes && item.aboutConcept ? (
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", stiffness: 300, damping: 35 }}
              className="md:hidden fixed inset-x-0 bottom-0 z-50 flex flex-col max-h-[65vh] rounded-t-2xl bg-surface-elevated border-t border-white/10 shadow-[0_-4px_24px_rgba(0,0,0,0.4)]"
            >
              <div className="shrink-0 flex items-center justify-between px-4 py-3 border-b border-white/10">
                <span className="font-heading text-xs font-medium uppercase tracking-wider text-text-secondary">
                  About concept
                </span>
                <button
                  onClick={() => setShowNotes(false)}
                  className="rounded-lg p-2 text-text-secondary hover:bg-white/10 hover:text-text-primary transition-colors touch-manipulation"
                  aria-label="Close notes"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <div className="notes-sidebar-content flex-1 overflow-y-auto overflow-x-hidden px-4 py-4 min-h-0 -webkit-overflow-scrolling-touch">
                <p className="font-body text-[15px] text-text-primary whitespace-pre-wrap leading-[1.65]">
                  {item.aboutConcept}
                </p>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>

        <p className="shrink-0 text-center font-body text-xs text-text-secondary py-2 border-t border-surface-elevated bg-surface">
          Scroll to zoom · Drag to pan
        </p>
      </motion.div>
    </AnimatePresence>
  );
}
