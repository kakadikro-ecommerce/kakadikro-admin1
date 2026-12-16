import { FormEvent, useEffect, useMemo, useState } from 'react';
import { X } from 'lucide-react';
import { getVariantDisplayName, Product } from '../../../../types/product';
import { BrandVideo } from '../../../../types/brandVideo';
import { productService } from '../../../../services/products-api';
import { parseApiError } from '../../../../services/axiosError';
import { resolveMediaUrl } from '../../../../utils/productMedia';

const MAX_VIDEO_BYTES = 100 * 1024 * 1024;

interface BrandVideoFormProps {
  video: BrandVideo | null;
  onClose: () => void;
  onSaved: () => void;
  onSubmitForm: (input: {
    productId: string;
    variantName: string;
    sortOrder: number;
    isActive: boolean;
    videoFile: File | null;
  }) => Promise<unknown>;
}

const BrandVideoForm = ({ video, onClose, onSaved, onSubmitForm }: BrandVideoFormProps) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [productId, setProductId] = useState(video?.product?.id || '');
  const [variantName, setVariantName] = useState(video?.variantName || '');
  const [sortOrder, setSortOrder] = useState(String(video?.sortOrder ?? 0));
  const [isActive, setIsActive] = useState(video?.isActive !== false);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState(
    video?.video?.url ? resolveMediaUrl(video.video.url) : '',
  );
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const loadProducts = async () => {
      setLoadingProducts(true);
      try {
        const response = await productService.adminGetAll({
          page: 1,
          limit: 1000,
          isActive: true,
        });
        if (!cancelled) {
          setProducts(response.products || []);
        }
      } catch (loadError) {
        if (!cancelled) {
          setError(parseApiError(loadError, 'Could not load products.').message);
        }
      } finally {
        if (!cancelled) setLoadingProducts(false);
      }
    };

    loadProducts();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!videoFile) return undefined;
    const objectUrl = URL.createObjectURL(videoFile);
    setPreviewUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [videoFile]);

  const productOptions = useMemo(() => {
    if (!video?.product?.id) return products;
    const alreadyListed = products.some(
      (product) => product._id === video.product?.id || product.id === video.product?.id,
    );
    if (alreadyListed) return products;

    return [
      {
        _id: video.product.id,
        name: video.product.name,
        variants: video.variantName
          ? [{ name: video.variantName, price: video.product.price || 0, mrp: video.product.mrp || 0, stock: 0 }]
          : [],
      } as Product,
      ...products,
    ];
  }, [products, video]);

  const selectedProduct = useMemo(
    () => productOptions.find((product) => product._id === productId || product.id === productId),
    [productOptions, productId],
  );

  const variantOptions = selectedProduct?.variants || [];

  const handleFile = (file: File | null) => {
    if (!file) {
      setVideoFile(null);
      setPreviewUrl(video?.video?.url ? resolveMediaUrl(video.video.url) : '');
      return;
    }

    if (file.type !== 'video/mp4') {
      setError('Upload an MP4 video.');
      return;
    }

    if (file.size > MAX_VIDEO_BYTES) {
      setError('Video must be 100MB or smaller.');
      return;
    }

    setError('');
    setVideoFile(file);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');

    if (!productId) {
      setError('Select the product this video promotes.');
      return;
    }

    if (!video && !videoFile) {
      setError('Upload an MP4 video.');
      return;
    }

    const parsedOrder = Number(sortOrder);
    if (!Number.isInteger(parsedOrder) || parsedOrder < 0) {
      setError('Order must be a whole number starting from 0.');
      return;
    }

    try {
      setSaving(true);
      await onSubmitForm({
        productId,
        variantName,
        sortOrder: parsedOrder,
        isActive,
        videoFile,
      });
      onSaved();
    } catch (submitError) {
      setError(parseApiError(submitError, 'Could not save the video.').message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/40 p-4">
      <form
        onSubmit={handleSubmit}
        className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-3xl bg-white p-6 shadow-xl"
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-[#003d4d]">
              {video ? 'Edit brand video' : 'Add brand video'}
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Price and title come from the selected product.
            </p>
          </div>
          <button type="button" onClick={onClose} className="rounded-full p-2 text-gray-500 hover:bg-gray-100">
            <X size={18} />
          </button>
        </div>

        <label className="mb-4 block text-sm font-semibold text-[#003d4d]">
          Video (MP4, up to 100MB)
          <input
            type="file"
            accept="video/mp4"
            className="mt-2 block w-full text-sm"
            onChange={(event) => handleFile(event.target.files?.[0] || null)}
          />
        </label>

        {previewUrl ? (
          <video
            key={previewUrl}
            src={previewUrl}
            className="mb-4 h-64 w-full rounded-2xl bg-black object-contain"
            controls
            muted
            playsInline
          />
        ) : null}

        <label className="mb-4 block text-sm font-semibold text-[#003d4d]">
          Product
          <select
            value={productId}
            onChange={(event) => {
              setProductId(event.target.value);
              setVariantName('');
            }}
            className="mt-2 h-12 w-full rounded-2xl bg-gray-50 px-4 text-sm outline-none"
            disabled={loadingProducts}
          >
            <option value="">{loadingProducts ? 'Loading products...' : 'Select a product'}</option>
            {productOptions.map((product) => (
              <option key={product._id} value={product._id}>
                {product.name}
              </option>
            ))}
          </select>
        </label>

        <label className="mb-4 block text-sm font-semibold text-[#003d4d]">
          Price to show
          <select
            value={variantName}
            onChange={(event) => setVariantName(event.target.value)}
            className="mt-2 h-12 w-full rounded-2xl bg-gray-50 px-4 text-sm outline-none"
            disabled={!selectedProduct}
          >
            <option value="">Lowest variant price</option>
            {variantOptions.map((variant, index) => {
              const label = getVariantDisplayName(variant) || `Option ${index + 1}`;
              return (
                <option key={`${label}-${index}`} value={label}>
                  {label} — ₹{Number(variant.price || 0).toLocaleString('en-IN')}
                </option>
              );
            })}
          </select>
        </label>

        <label className="mb-4 block text-sm font-semibold text-[#003d4d]">
          Display order
          <input
            type="number"
            min={0}
            value={sortOrder}
            onChange={(event) => setSortOrder(event.target.value)}
            className="mt-2 h-12 w-full rounded-2xl bg-gray-50 px-4 text-sm outline-none"
          />
        </label>

        <label className="mb-5 flex items-center gap-3 text-sm font-semibold text-[#003d4d]">
          <input
            type="checkbox"
            checked={isActive}
            onChange={(event) => setIsActive(event.target.checked)}
          />
          Show on the website
        </label>

        {error ? <p className="mb-4 text-sm font-medium text-rose-600">{error}</p> : null}

        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl px-4 py-2 text-sm font-semibold text-gray-600"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-[#003d4d] px-5 py-2 text-sm font-semibold text-white disabled:opacity-60"
          >
            {saving ? 'Saving...' : 'Save video'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default BrandVideoForm;
