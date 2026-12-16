import { FormEvent, useEffect, useMemo, useState } from 'react';
import { X } from 'lucide-react';
import {
  HERO_BANNER_PRODUCT_TYPES,
  HeroBanner,
  HeroBannerProductType,
} from '../../../../types/heroBanner';
import { parseApiError } from '../../../../services/axiosError';
import { resolveMediaUrl } from '../../../../utils/productMedia';

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

interface HeroBannerFormProps {
  banner: HeroBanner | null;
  onClose: () => void;
  onSaved: () => void;
  onSubmitForm: (input: {
    productType: HeroBannerProductType;
    sortOrder: number;
    isActive: boolean;
    altText: string;
    imageFile: File | null;
  }) => Promise<unknown>;
}

const HeroBannerForm = ({ banner, onClose, onSaved, onSubmitForm }: HeroBannerFormProps) => {
  const [productType, setProductType] = useState<HeroBannerProductType>(
    banner?.productType || 'HOME',
  );
  const [sortOrder, setSortOrder] = useState(String(banner?.sortOrder ?? 0));
  const [isActive, setIsActive] = useState(banner?.isActive !== false);
  const [altText, setAltText] = useState(banner?.image?.altText || '');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState(
    banner?.image?.url ? resolveMediaUrl(banner.image.url) : '',
  );
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const selectedHint = useMemo(
    () => HERO_BANNER_PRODUCT_TYPES.find((item) => item.code === productType)?.hint || '',
    [productType],
  );

  useEffect(() => {
    if (!imageFile) return undefined;
    const objectUrl = URL.createObjectURL(imageFile);
    setPreviewUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [imageFile]);

  const handleFile = (file: File | null) => {
    if (!file) {
      setImageFile(null);
      setPreviewUrl(banner?.image?.url ? resolveMediaUrl(banner.image.url) : '');
      return;
    }

    if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
      setError('Upload a JPEG, PNG, or WebP image.');
      return;
    }

    if (file.size > MAX_IMAGE_BYTES) {
      setError('Image must be 5MB or smaller.');
      return;
    }

    setError('');
    setImageFile(file);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');

    if (!productType) {
      setError('Select where this banner should appear.');
      return;
    }

    if (!banner && !imageFile) {
      setError('Upload a banner image.');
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
        productType,
        sortOrder: parsedOrder,
        isActive,
        altText,
        imageFile,
      });
      onSaved();
    } catch (submitError) {
      setError(parseApiError(submitError, 'Could not save the banner.').message);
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
              {banner ? 'Edit hero banner' : 'Add hero banner'}
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Upload a banner image and choose where it should appear.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-gray-500 hover:bg-gray-100"
          >
            <X size={18} />
          </button>
        </div>

        <label className="mb-4 block text-sm font-semibold text-[#003d4d]">
          Show on
          <select
            value={productType}
            onChange={(event) =>
              setProductType(event.target.value as HeroBannerProductType)
            }
            className="mt-2 h-12 w-full rounded-2xl bg-gray-50 px-4 text-sm outline-none"
          >
            {HERO_BANNER_PRODUCT_TYPES.map((type) => (
              <option key={type.code} value={type.code}>
                {type.label}
              </option>
            ))}
          </select>
          {selectedHint ? (
            <span className="mt-1 block text-xs font-medium text-gray-500">{selectedHint}</span>
          ) : null}
        </label>

        <label className="mb-4 block text-sm font-semibold text-[#003d4d]">
          Banner image (JPEG, PNG, or WebP, up to 5MB)
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="mt-2 block w-full text-sm"
            onChange={(event) => handleFile(event.target.files?.[0] || null)}
          />
          <span className="mt-1 block text-xs font-medium text-gray-500">
            Recommended size: 1920×654px
          </span>
        </label>

        {previewUrl ? (
          <img
            src={previewUrl}
            alt="Banner preview"
            className="mb-4 h-auto w-full rounded-2xl bg-gray-100 object-contain"
          />
        ) : null}

        <label className="mb-4 block text-sm font-semibold text-[#003d4d]">
          Display order
          <input
            type="number"
            min={0}
            value={sortOrder}
            onChange={(event) => setSortOrder(event.target.value)}
            className="mt-2 h-12 w-full rounded-2xl bg-gray-50 px-4 text-sm outline-none"
          />
          <span className="mt-1 block text-xs font-medium text-gray-500">
            Lower numbers show first (useful for the homepage carousel).
          </span>
        </label>

        <label className="mb-4 block text-sm font-semibold text-[#003d4d]">
          Alt text (optional)
          <input
            type="text"
            value={altText}
            onChange={(event) => setAltText(event.target.value)}
            maxLength={200}
            placeholder="Describe the banner for accessibility"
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
            {saving ? 'Saving...' : 'Save banner'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default HeroBannerForm;
