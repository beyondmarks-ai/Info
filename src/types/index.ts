export type CategoryId = string;

export interface Infographic {
  id: string;
  title: string;
  category: CategoryId;
  imageUrl: string;
  imageWidth: number;
  imageHeight: number;
  hdDownloadUrl?: string;
  aboutConcept?: string;
}

export interface Category {
  id: string;
  label: string;
}
