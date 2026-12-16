import api from './axiosInstance';
import { BrandVideo } from '../types/brandVideo';

export interface BrandVideoListResponse {
  videos: BrandVideo[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface BrandVideoInput {
  productId: string;
  variantName?: string;
  sortOrder?: number;
  isActive?: boolean;
  videoFile?: File | null;
}

const unwrapList = (payload: any, page: number, limit: number): BrandVideoListResponse => {
  const videos = Array.isArray(payload?.data)
    ? payload.data
    : Array.isArray(payload?.videos)
      ? payload.videos
      : [];
  const pagination = payload?.pagination || {
    total: videos.length,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(videos.length / limit)),
  };

  return { videos, pagination };
};

const unwrapOne = (payload: any): BrandVideo => payload?.data ?? payload;

const toFormData = (input: BrandVideoInput) => {
  const data = new FormData();
  data.append('productId', input.productId);
  data.append('variantName', input.variantName || '');
  data.append('sortOrder', String(input.sortOrder ?? 0));
  data.append('isActive', String(input.isActive !== false));
  if (input.videoFile) {
    data.append('video', input.videoFile);
  }
  return data;
};

export const brandVideoService = {
  adminGetAll: async (page = 1, limit = 10): Promise<BrandVideoListResponse> => {
    const response = await api.get(`/admin/brand-videos?page=${page}&limit=${limit}`);
    return unwrapList(response.data, page, limit);
  },

  create: async (input: BrandVideoInput): Promise<BrandVideo> => {
    const response = await api.post('/admin/brand-videos', toFormData(input));
    return unwrapOne(response.data);
  },

  update: async (id: string, input: BrandVideoInput): Promise<BrandVideo> => {
    const response = await api.put(`/admin/brand-videos/${id}`, toFormData(input));
    return unwrapOne(response.data);
  },

  updateStatus: async (id: string, isActive: boolean): Promise<BrandVideo> => {
    const response = await api.put(`/admin/brand-videos/${id}`, { isActive });
    return unwrapOne(response.data);
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/admin/brand-videos/${id}`);
  },
};
