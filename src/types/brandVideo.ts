export interface BrandVideoProduct {
  id: string;
  name: string;
  slug: string;
  isActive?: boolean;
  image?: string | null;
  price?: number | null;
  mrp?: number | null;
  variantName?: string;
}

export interface BrandVideo {
  id: string;
  _id: string;
  sortOrder: number;
  isActive: boolean;
  variantName: string;
  video: {
    url: string;
    key?: string;
    altText?: string;
  } | null;
  product: BrandVideoProduct | null;
  createdAt?: string;
  updatedAt?: string;
}
