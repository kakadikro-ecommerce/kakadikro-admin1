import { useEffect, useState } from 'react';
import { Edit2, Plus, Trash2 } from 'lucide-react';
import Alert from '../../../pages/UiElements/Alerts';
import Pagination from '../../../pages/UiElements/Pagination';
import TableLoaderRow from '../../../pages/UiElements/TableLoaderRow';
import {
  getHeroBannerProductTypeLabel,
  HeroBanner,
} from '../../../types/heroBanner';
import { heroBannerService } from '../../../services/heroBanners-api';
import { parseApiError } from '../../../services/axiosError';
import HeroBannerForm from './form/HeroBannerForm';
import { resolveMediaUrl } from '../../../utils/productMedia';

const HeroBanners = () => {
  const [banners, setBanners] = useState<HeroBanner[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedBanner, setSelectedBanner] = useState<HeroBanner | null>(null);
  const [bannerToDelete, setBannerToDelete] = useState<HeroBanner | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [notification, setNotification] = useState<{
    show: boolean;
    type: 'success' | 'error' | 'info' | 'warning';
    message: string;
  }>({ show: false, type: 'success', message: '' });

  const showNotification = (
    type: 'success' | 'error' | 'info' | 'warning',
    message: string,
  ) => {
    setNotification({ show: true, type, message });
    setTimeout(() => setNotification((prev) => ({ ...prev, show: false })), 4000);
  };

  const loadBanners = async (page = 1) => {
    try {
      setLoading(true);
      const response = await heroBannerService.adminGetAll(page, 10);
      setBanners(response.banners);
      setTotalPages(response.pagination.totalPages || 1);
      setTotalItems(response.pagination.total || 0);
      setCurrentPage(response.pagination.page || page);
    } catch (error) {
      showNotification('error', parseApiError(error, 'Failed to load hero banners.').message);
      setBanners([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBanners(currentPage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage]);

  const handleToggle = async (banner: HeroBanner) => {
    try {
      setUpdatingId(banner.id);
      await heroBannerService.updateStatus(banner.id, !banner.isActive);
      await loadBanners(currentPage);
    } catch (error) {
      showNotification('error', parseApiError(error, 'Could not update banner status.').message);
    } finally {
      setUpdatingId(null);
    }
  };

  const processDelete = async () => {
    if (!bannerToDelete) return;
    try {
      setIsDeleting(true);
      await heroBannerService.delete(bannerToDelete.id);
      setBannerToDelete(null);
      showNotification('success', 'Hero banner deleted.');
      await loadBanners(currentPage);
    } catch (error) {
      showNotification('error', parseApiError(error, 'Could not delete the banner.').message);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="relative min-h-screen font-sans">
      {notification.show && (
        <Alert
          type={notification.type}
          message={notification.message}
          onClose={() => setNotification((prev) => ({ ...prev, show: false }))}
        />
      )}

      <div className="mx-auto w-full max-w-8xl overflow-hidden rounded-[2rem] border border-gray-100 bg-white p-3 shadow-sm sm:p-4 md:p-8">
        <div className="mb-6 flex items-center justify-between gap-4 border-b border-gray-50 pb-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#003d4d] md:text-3xl">
              Hero Banners
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Manage homepage carousel images and Crosslife / Crossline product page banners.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setSelectedBanner(null);
              setIsFormOpen(true);
            }}
            className="inline-flex items-center gap-2 rounded-2xl bg-[#003d4d] px-4 py-3 text-sm font-semibold text-white"
          >
            <Plus size={16} />
            Add banner
          </button>
        </div>

        <div className="table-scroll-wrapper overflow-x-auto">
          <table className="w-full min-w-[760px] border-separate border-spacing-y-3 text-left">
            <thead>
              <tr className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#003d4d]">
                <th className="px-4 py-2">Banner</th>
                <th className="px-4 py-2">Show on</th>
                <th className="px-4 py-2">Order</th>
                <th className="px-4 py-2">Visible</th>
                <th className="px-4 py-2">Updated</th>
                <th className="px-4 py-2 text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <TableLoaderRow colSpan={6} />
              ) : banners.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="py-16 text-center text-sm font-semibold uppercase tracking-wider text-gray-400"
                  >
                    No hero banners yet
                  </td>
                </tr>
              ) : (
                banners.map((banner) => (
                  <tr key={banner.id}>
                    <td className="rounded-l-2xl bg-gray-50/50 px-4 py-3">
                      {banner.image?.url ? (
                        <img
                          src={resolveMediaUrl(banner.image.url)}
                          alt={banner.image.altText || getHeroBannerProductTypeLabel(banner.productType)}
                          className="h-16 w-40 rounded-lg bg-gray-200 object-cover"
                        />
                      ) : (
                        <span className="text-xs text-gray-400">No file</span>
                      )}
                    </td>
                    <td className="bg-gray-50/50 px-4 py-3 text-sm font-bold text-gray-900">
                      {getHeroBannerProductTypeLabel(banner.productType)}
                    </td>
                    <td className="bg-gray-50/50 px-4 py-3 text-sm font-bold text-gray-800">
                      {banner.sortOrder ?? 0}
                    </td>
                    <td className="bg-gray-50/50 px-4 py-3">
                      <button
                        type="button"
                        disabled={updatingId === banner.id}
                        onClick={() => handleToggle(banner)}
                        className={`rounded-full px-3 py-1 text-xs font-bold ${
                          banner.isActive
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-gray-200 text-gray-600'
                        }`}
                      >
                        {banner.isActive ? 'Shown' : 'Hidden'}
                      </button>
                    </td>
                    <td className="bg-gray-50/50 px-4 py-3 text-sm text-gray-600">
                      {banner.updatedAt
                        ? new Date(banner.updatedAt).toLocaleDateString('en-IN')
                        : '—'}
                    </td>
                    <td className="rounded-r-2xl bg-gray-50/50 px-4 py-3 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedBanner(banner);
                            setIsFormOpen(true);
                          }}
                          className="rounded-lg p-2 text-gray-500 hover:bg-white hover:text-[#003d4d]"
                          title="Edit"
                        >
                          <Edit2 size={18} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setBannerToDelete(banner)}
                          className="rounded-lg p-2 text-gray-500 hover:bg-rose-50 hover:text-rose-600"
                          title="Delete"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={totalItems}
          itemsPerPage={10}
          onPageChange={setCurrentPage}
          loading={loading}
        />
      </div>

      {isFormOpen && (
        <HeroBannerForm
          banner={selectedBanner}
          onClose={() => setIsFormOpen(false)}
          onSaved={() => {
            setIsFormOpen(false);
            showNotification(
              'success',
              selectedBanner ? 'Hero banner updated.' : 'Hero banner added.',
            );
            loadBanners(currentPage);
          }}
          onSubmitForm={(input) =>
            selectedBanner
              ? heroBannerService.update(selectedBanner.id, input)
              : heroBannerService.create(input)
          }
        />
      )}

      {bannerToDelete && (
        <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-3xl bg-white p-6">
            <h2 className="text-lg font-bold text-[#003d4d]">Delete this banner?</h2>
            <p className="mt-2 text-sm text-gray-600">
              The {getHeroBannerProductTypeLabel(bannerToDelete.productType)} hero
              banner will be removed from the website.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setBannerToDelete(null)}
                className="px-4 py-2 text-sm font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={processDelete}
                className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
              >
                {isDeleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HeroBanners;
