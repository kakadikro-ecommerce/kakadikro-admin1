import api from './axiosInstance';
import { HeroBanner, HeroBannerProductType } from '../types/heroBanner';

export interface HeroBannerListResponse {
  banners: HeroBanner[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface HeroBannerInput {
  productType: HeroBannerProductType;
  sortOrder?: number;
  isActive?: boolean;
  altText?: string;
  imageFile?: File | null;
}

const unwrapList = (payload: any, page: number, limit: number): HeroBannerListResponse => {
  const banners = Array.isArray(payload?.data)
    ? payload.data
    : Array.isArray(payload?.banners)
      ? payload.banners
      : [];
  const pagination = payload?.pagination || {
    total: banners.length,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(banners.length / limit)),
  };

  return { banners, pagination };
};

const unwrapOne = (payload: any): HeroBanner => payload?.data ?? payload;

const toFormData = (input: HeroBannerInput) => {
  const data = new FormData();
  data.append('productType', input.productType);
  data.append('sortOrder', String(input.sortOrder ?? 0));
  data.append('isActive', String(input.isActive !== false));
  if (input.altText !== undefined) {
    data.append('altText', input.altText || '');
  }
  if (input.imageFile) {
    data.append('image', input.imageFile);
  }
  return data;
};

export const heroBannerService = {
  adminGetAll: async (page = 1, limit = 10): Promise<HeroBannerListResponse> => {
    const response = await api.get(`/admin/hero-banners?page=${page}&limit=${limit}`);
    return unwrapList(response.data, page, limit);
  },

  create: async (input: HeroBannerInput): Promise<HeroBanner> => {
    const response = await api.post('/admin/hero-banners', toFormData(input));
    return unwrapOne(response.data);
  },

  update: async (id: string, input: HeroBannerInput): Promise<HeroBanner> => {
    const response = await api.put(`/admin/hero-banners/${id}`, toFormData(input));
    return unwrapOne(response.data);
  },

  updateStatus: async (id: string, isActive: boolean): Promise<HeroBanner> => {
    const response = await api.put(`/admin/hero-banners/${id}`, { isActive });
    return unwrapOne(response.data);
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/admin/hero-banners/${id}`);
  },
};
