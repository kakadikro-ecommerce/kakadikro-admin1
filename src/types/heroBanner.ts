export type HeroBannerProductType = 'HOME' | 'CROSSLIFE' | 'CROSSLINE';

export interface HeroBanner {
  id: string;
  _id: string;
  productType: HeroBannerProductType;
  sortOrder: number;
  isActive: boolean;
  image: {
    url: string;
    key?: string;
    altText?: string;
  } | null;
  createdAt?: string;
  updatedAt?: string;
}

export const HERO_BANNER_PRODUCT_TYPES: {
  code: HeroBannerProductType;
  label: string;
  hint: string;
}[] = [
  { code: 'HOME', label: 'Home', hint: 'Homepage carousel (add 3–4 images)' },
  { code: 'CROSSLIFE', label: 'Crosslife', hint: 'Crosslife product pages (single image)' },
  { code: 'CROSSLINE', label: 'Crossline', hint: 'Crossline product pages (single image)' },
];

export const getHeroBannerProductTypeLabel = (code?: string) => {
  const match = HERO_BANNER_PRODUCT_TYPES.find((item) => item.code === code);
  return match?.label || code || '—';
};
