"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { Category } from "@/types";
import type { Infographic } from "@/types";

export interface UploadPayload {
  title: string;
  category: string;
  imageUrl: string;
  imageWidth: number;
  imageHeight: number;
  aboutConcept?: string;
}

interface UploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpload: (item: UploadPayload, imageFile?: File) => void | Promise<void>;
  categories: Category[];
  onAddCategory: (category: Category) => void;
}

type ImageSource = "file" | "url";

function getImageDimensions(
  url: string
): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight });
    img.onerror = () => resolve({ width: 1920, height: 1080 });
    img.src = url;
  });
}

const ADD_NEW_ID = "__add_new__";

export function UploadModal({ isOpen, onClose, onUpload, categories, onAddCategory }: UploadModalProps) {
  const [title, setTitle] = useState("");
  const [imageSource, setImageSource] = useState<ImageSource>("url");
  const [imageUrl, setImageUrl] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [aboutConcept, setAboutConcept] = useState("");
  const [category, setCategory] = useState<string>("");
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const newCategoryInputRef = useRef<HTMLInputElement>(null);

  const selectableCategories = categories.filter((c) => c.id !== "all");
  const defaultCategoryId = selectableCategories.length > 0 ? selectableCategories[0].id : "";

  useEffect(() => {
    if (isOpen && !category) setCategory(defaultCategoryId);
  }, [isOpen, defaultCategoryId]);

  const resetForm = () => {
    setTitle("");
    setImageUrl("");
    setImageFile(null);
    setAboutConcept("");
    setCategory(defaultCategoryId);
    setShowAddCategory(false);
    setNewCategoryName("");
    setImageSource("url");
    setError("");
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setError("Title is required.");
      return;
    }
    if (!category) {
      setError("Please add and select a category.");
      return;
    }

    let finalUrl = "";
    let width = 1920;
    let height = 1080;

    if (imageSource === "url") {
      const url = imageUrl.trim();
      if (!url) {
        setError("Please enter an image URL.");
        return;
      }
      finalUrl = url;
      const dims = await getImageDimensions(url);
      width = dims.width;
      height = dims.height;
    } else {
      if (!imageFile) {
        setError("Please select an image file.");
        return;
      }
      const dims = await new Promise<{ width: number; height: number }>((resolve) => {
        const url = URL.createObjectURL(imageFile);
        const img = new window.Image();
        img.onload = () => {
          URL.revokeObjectURL(url);
          resolve({ width: img.naturalWidth, height: img.naturalHeight });
        };
        img.onerror = () => {
          URL.revokeObjectURL(url);
          resolve({ width: 1920, height: 1080 });
        };
        img.src = url;
      });
      width = dims.width;
      height = dims.height;
    }

    setSubmitting(true);
    try {
      if (imageSource === "url") {
        await onUpload({
          title: trimmedTitle,
          category,
          imageUrl: finalUrl,
          imageWidth: width,
          imageHeight: height,
          aboutConcept: aboutConcept.trim() || undefined,
        });
      } else {
        await onUpload(
          {
            title: trimmedTitle,
            category,
            imageUrl: "",
            imageWidth: width,
            imageHeight: height,
            aboutConcept: aboutConcept.trim() || undefined,
          },
          imageFile!
        );
      }
      handleClose();
    } catch (err) {
      setError((err as Error).message || "Upload failed.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddCategory = () => {
    const name = newCategoryName.trim();
    if (!name) {
      setError("Enter a category name.");
      return;
    }
    const id = `custom-${Date.now()}`;
    const newCat: Category = { id, label: name };
    onAddCategory(newCat);
    setCategory(id);
    setNewCategoryName("");
    setShowAddCategory(false);
    setError("");
    newCategoryInputRef.current?.blur();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-[60] flex items-center justify-center bg-surface/90 backdrop-blur-sm p-4 overflow-y-auto"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={handleClose}
      >
        <motion.div
          className="w-full max-w-lg rounded-2xl bg-surface-elevated border border-surface-card shadow-xl my-8"
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          transition={{ type: "spring", stiffness: 400, damping: 30 }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex justify-between items-center p-6 pb-0">
            <h3 className="font-heading text-xl font-semibold text-text-primary">
              Add infographic
            </h3>
            <button
              type="button"
              onClick={handleClose}
              className="rounded-lg p-1.5 text-text-secondary hover:bg-surface-card hover:text-text-primary transition-colors"
              aria-label="Close"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <div>
              <label htmlFor="upload-title" className="block font-body text-sm font-medium text-text-primary mb-1.5">
                Title <span className="text-text-secondary">*</span>
              </label>
              <input
                id="upload-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. The Science of Sleep"
                className="w-full rounded-xl border border-surface-card bg-surface px-4 py-3 text-text-primary placeholder:text-text-secondary focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30 font-body"
              />
            </div>

            <div>
              <span className="block font-body text-sm font-medium text-text-primary mb-2">
                Image
              </span>
              <div className="flex gap-2 mb-2">
                <button
                  type="button"
                  onClick={() => setImageSource("url")}
                  className={`flex-1 rounded-lg py-2 font-body text-sm font-medium transition-colors ${
                    imageSource === "url"
                      ? "bg-accent text-surface"
                      : "bg-surface text-text-secondary hover:bg-surface-card"
                  }`}
                >
                  Image URL
                </button>
                <button
                  type="button"
                  onClick={() => setImageSource("file")}
                  className={`flex-1 rounded-lg py-2 font-body text-sm font-medium transition-colors ${
                    imageSource === "file"
                      ? "bg-accent text-surface"
                      : "bg-surface text-text-secondary hover:bg-surface-card"
                  }`}
                >
                  Upload file
                </button>
              </div>
              {imageSource === "url" ? (
                <input
                  type="url"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://example.com/image.png"
                  className="w-full rounded-xl border border-surface-card bg-surface px-4 py-3 text-text-primary placeholder:text-text-secondary focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30 font-body text-sm"
                />
              ) : (
                <div className="flex items-center gap-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => setImageFile(e.target.files?.[0] ?? null)}
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="rounded-xl border border-surface-card bg-surface px-4 py-3 text-text-secondary hover:border-accent/50 hover:text-text-primary font-body text-sm transition-colors"
                  >
                    {imageFile ? imageFile.name : "Choose image"}
                  </button>
                </div>
              )}
            </div>

            <div>
              <label htmlFor="upload-about" className="block font-body text-sm font-medium text-text-primary mb-1.5">
                About concept
              </label>
              <textarea
                id="upload-about"
                value={aboutConcept}
                onChange={(e) => setAboutConcept(e.target.value)}
                placeholder="Brief description of the concept or infographic..."
                rows={4}
                className="w-full rounded-xl border border-surface-card bg-surface px-4 py-3 text-text-primary placeholder:text-text-secondary focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30 font-body resize-none"
              />
            </div>

            <div>
              <label htmlFor="upload-category" className="block font-body text-sm font-medium text-text-primary mb-1.5">
                Category
              </label>
              {!showAddCategory ? (
                <div className="space-y-2">
                  <select
                    id="upload-category"
                    value={category}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val === ADD_NEW_ID) {
                        setShowAddCategory(true);
                        setTimeout(() => newCategoryInputRef.current?.focus(), 50);
                      } else {
                        setCategory(val);
                      }
                    }}
                    className="w-full rounded-xl border border-surface-card bg-surface px-4 py-3 text-text-primary focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30 font-body"
                  >
                    {selectableCategories.length === 0 && (
                      <option value="">Select or add category</option>
                    )}
                    {selectableCategories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                    <option value={ADD_NEW_ID}>+ Add new category</option>
                  </select>
                </div>
              ) : (
                <div className="flex gap-2">
                  <input
                    ref={newCategoryInputRef}
                    type="text"
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddCategory();
                      }
                      if (e.key === "Escape") {
                        setShowAddCategory(false);
                        setNewCategoryName("");
                        setCategory(defaultCategoryId);
                      }
                    }}
                    placeholder="Category name"
                    className="flex-1 rounded-xl border border-surface-card bg-surface px-4 py-3 text-text-primary placeholder:text-text-secondary focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30 font-body"
                  />
                  <button
                    type="button"
                    onClick={handleAddCategory}
                    className="rounded-xl bg-accent px-4 py-3 font-body text-sm font-medium text-surface hover:bg-accent-hover transition-colors shrink-0"
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowAddCategory(false);
                      setNewCategoryName("");
                      setCategory(defaultCategoryId);
                    }}
                    className="rounded-xl border border-surface-card px-4 py-3 font-body text-sm text-text-secondary hover:bg-surface-card hover:text-text-primary transition-colors shrink-0"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>

            {error && (
              <p className="text-sm text-red-400" role="alert">
                {error}
              </p>
            )}

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={handleClose}
                className="flex-1 rounded-xl border border-surface-card py-3 font-body text-sm font-medium text-text-primary hover:bg-surface-card transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 rounded-xl bg-accent py-3 font-body text-sm font-medium text-surface hover:bg-accent-hover transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? "Adding…" : "Add infographic"}
              </button>
            </div>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
