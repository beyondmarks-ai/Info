"use client";

import { useMemo, useState, useEffect } from "react";
import { Hero } from "@/components/Hero";
import { FilterPills } from "@/components/FilterPills";
import { MasonryGrid } from "@/components/MasonryGrid";
import { FocusModal } from "@/components/FocusModal";
import { PinModal } from "@/components/PinModal";
import { UploadModal } from "@/components/UploadModal";
import { defaultCategories } from "@/data/categories";
import {
  getCategories,
  getInfographics,
  addCategory as addCategoryToFirebase,
  addInfographic as addInfographicToFirebase,
} from "@/lib/firebase-services";
import type { Category } from "@/types";
import type { Infographic } from "@/types";
import type { CategoryId } from "@/types";

export default function Home() {
  const [infographics, setInfographics] = useState<Infographic[]>([]);
  const [customCategories, setCustomCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<CategoryId>("all");
  const [selectedItem, setSelectedItem] = useState<Infographic | null>(null);
  const [pinModalOpen, setPinModalOpen] = useState(false);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);

  const categories = useMemo(
    () => [...defaultCategories, ...customCategories],
    [customCategories]
  );

  const selectableCategories = useMemo(
    () => customCategories,
    [customCategories]
  );

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const [infos, cats] = await Promise.all([
          getInfographics(),
          getCategories(),
        ]);
        if (!cancelled) {
          setInfographics(infos);
          setCustomCategories(cats);
        }
      } catch (err) {
        if (!cancelled) {
          setInfographics([]);
          setCustomCategories([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleAddCategory = async (category: Category) => {
    await addCategoryToFirebase(category);
    setCustomCategories((prev) => [...prev, category]);
  };

  const filteredItems = useMemo(() => {
    return infographics.filter((item) => {
      const matchesSearch =
        !searchQuery.trim() ||
        item.title.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory =
        activeCategory === "all" || item.category === activeCategory;
      return matchesSearch && matchesCategory;
    });
  }, [infographics, searchQuery, activeCategory]);

  const handlePinSuccess = () => {
    setUploadModalOpen(true);
  };

  const handleUpload = async (
    item: { title: string; category: string; imageUrl: string; imageWidth: number; imageHeight: number; aboutConcept?: string },
    imageFile?: File
  ) => {
    const newItem = await addInfographicToFirebase(item, imageFile);
    setInfographics((prev) => [newItem, ...prev]);
  };

  return (
    <main className="min-h-screen bg-surface flex flex-col">
      {/* Add button: bottom-right on mobile (avoids overlapping hero), top-right on desktop */}
      <div className="fixed bottom-20 right-4 z-40 sm:bottom-auto sm:top-6 sm:right-6">
        <button
          type="button"
          onClick={() => setPinModalOpen(true)}
          className="flex items-center justify-center w-12 h-12 rounded-full bg-accent text-surface hover:bg-accent-hover shadow-lg hover:shadow-accent/20 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface sm:w-auto sm:h-auto sm:px-5 sm:py-3 sm:gap-2 font-body text-sm font-medium"
          aria-label="Add infographic"
        >
          <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          <span className="hidden sm:inline">Add</span>
        </button>
      </div>

      <div className="flex-1 flex flex-col">
        <Hero searchQuery={searchQuery} onSearchChange={setSearchQuery} />
        <FilterPills
          categories={categories}
          activeCategory={activeCategory}
          onSelect={setActiveCategory}
        />
        <section className="pb-12 sm:pb-16 w-full flex-1">
          {loading ? (
            <div className="flex justify-center items-center py-20">
              <p className="font-body text-text-secondary">Loading…</p>
            </div>
          ) : (
            <MasonryGrid items={filteredItems} onSelect={setSelectedItem} />
          )}
        </section>
      </div>

      <footer className="shrink-0 border-t border-white/5 py-4 px-4 sm:px-6">
        <p className="text-center font-body text-xs text-text-secondary">
          Powered by{" "}
          <span className="font-heading font-semibold text-text-primary/90">
            Beyond Marks AI Academy
          </span>
          <span className="text-text-secondary">, Bidar</span>
        </p>
      </footer>

      {selectedItem && (
        <FocusModal
          item={selectedItem}
          onClose={() => setSelectedItem(null)}
        />
      )}

      <PinModal
        isOpen={pinModalOpen}
        onClose={() => setPinModalOpen(false)}
        onSuccess={handlePinSuccess}
      />

      <UploadModal
        isOpen={uploadModalOpen}
        onClose={() => setUploadModalOpen(false)}
        onUpload={handleUpload}
        categories={selectableCategories}
        onAddCategory={handleAddCategory}
      />
    </main>
  );
}
