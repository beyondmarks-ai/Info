"use client";

import {
  collection,
  doc,
  getDocs,
  setDoc,
  addDoc,
  serverTimestamp,
  query,
  orderBy,
} from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { db, storage } from "./firebase";
import type { Category } from "@/types";
import type { Infographic } from "@/types";

const CATEGORIES_COLLECTION = "categories";
const INFOGRAPHICS_COLLECTION = "infographics";
const STORAGE_PREFIX = "infographics";

function requireDb() {
  if (!db) throw new Error("Firebase is not configured. Add .env.local with your Firebase config (see .env.local.example).");
}

export async function getCategories(): Promise<Category[]> {
  if (!db) return [];
  const snap = await getDocs(collection(db, CATEGORIES_COLLECTION));
  return snap.docs.map((d) => ({ id: d.id, label: d.data().label as string }));
}

export async function addCategory(category: Category): Promise<void> {
  requireDb();
  await setDoc(doc(db!, CATEGORIES_COLLECTION, category.id), {
    label: category.label,
  });
}

export async function getInfographics(): Promise<Infographic[]> {
  if (!db) return [];
  const q = query(
    collection(db, INFOGRAPHICS_COLLECTION),
    orderBy("createdAt", "desc")
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => {
    const data = d.data();
    return {
      id: d.id,
      title: data.title as string,
      category: data.category as string,
      imageUrl: data.imageUrl as string,
      imageWidth: data.imageWidth as number,
      imageHeight: data.imageHeight as number,
      aboutConcept: data.aboutConcept as string | undefined,
      hdDownloadUrl: data.hdDownloadUrl as string | undefined,
    };
  });
}

export async function addInfographic(
  item: Omit<Infographic, "id">,
  imageFile?: File
): Promise<Infographic> {
  requireDb();
  let imageUrl = item.imageUrl;
  let imageWidth = item.imageWidth;
  let imageHeight = item.imageHeight;

  if (imageFile && storage) {
    const storageRef = ref(
      storage,
      `${STORAGE_PREFIX}/${Date.now()}_${imageFile.name}`
    );
    await uploadBytes(storageRef, imageFile);
    imageUrl = await getDownloadURL(storageRef);
    const dims = await getImageDimensions(imageUrl);
    imageWidth = dims.width;
    imageHeight = dims.height;
  }

  const docRef = await addDoc(collection(db!, INFOGRAPHICS_COLLECTION), {
    title: item.title,
    category: item.category,
    imageUrl,
    imageWidth,
    imageHeight,
    aboutConcept: item.aboutConcept ?? null,
    createdAt: serverTimestamp(),
  });

  return {
    id: docRef.id,
    title: item.title,
    category: item.category,
    imageUrl,
    imageWidth,
    imageHeight,
    aboutConcept: item.aboutConcept,
  };
}

function getImageDimensions(
  url: string
): Promise<{ width: number; height: number }> {
  return new Promise((resolve) => {
    const img = new window.Image();
    img.onload = () =>
      resolve({ width: img.naturalWidth, height: img.naturalHeight });
    img.onerror = () => resolve({ width: 1920, height: 1080 });
    img.src = url;
  });
}
