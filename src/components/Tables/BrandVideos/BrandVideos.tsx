import { useEffect, useState } from 'react';
import { Edit2, Plus, Trash2 } from 'lucide-react';
import Alert from '../../../pages/UiElements/Alerts';
import Pagination from '../../../pages/UiElements/Pagination';
import TableLoaderRow from '../../../pages/UiElements/TableLoaderRow';
import { BrandVideo } from '../../../types/brandVideo';
import { brandVideoService } from '../../../services/brandVideos-api';
import { parseApiError } from '../../../services/axiosError';
import BrandVideoForm from './form/BrandVideoForm';
import { resolveMediaUrl } from '../../../utils/productMedia';

const BrandVideos = () => {
  const [videos, setVideos] = useState<BrandVideo[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedVideo, setSelectedVideo] = useState<BrandVideo | null>(null);
  const [videoToDelete, setVideoToDelete] = useState<BrandVideo | null>(null);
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

  const loadVideos = async (page = 1) => {
    try {
      setLoading(true);
      const response = await brandVideoService.adminGetAll(page, 10);
      setVideos(response.videos);
      setTotalPages(response.pagination.totalPages || 1);
      setTotalItems(response.pagination.total || 0);
      setCurrentPage(response.pagination.page || page);
    } catch (error) {
      showNotification('error', parseApiError(error, 'Failed to load brand videos.').message);
      setVideos([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadVideos(currentPage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage]);

  const handleToggle = async (video: BrandVideo) => {
    try {
      setUpdatingId(video.id);
      await brandVideoService.updateStatus(video.id, !video.isActive);
      await loadVideos(currentPage);
    } catch (error) {
      showNotification('error', parseApiError(error, 'Could not update video status.').message);
    } finally {
      setUpdatingId(null);
    }
  };

  const processDelete = async () => {
    if (!videoToDelete) return;
    try {
      setIsDeleting(true);
      await brandVideoService.delete(videoToDelete.id);
      setVideoToDelete(null);
      showNotification('success', 'Brand video deleted.');
      await loadVideos(currentPage);
    } catch (error) {
      showNotification('error', parseApiError(error, 'Could not delete the video.').message);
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
              Brand Videos
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Upload reel-style videos and link each one to a product.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setSelectedVideo(null);
              setIsFormOpen(true);
            }}
            className="inline-flex items-center gap-2 rounded-2xl bg-[#003d4d] px-4 py-3 text-sm font-semibold text-white"
          >
            <Plus size={16} />
            Add video
          </button>
        </div>

        <div className="table-scroll-wrapper overflow-x-auto">
          <table className="w-full min-w-[760px] border-separate border-spacing-y-3 text-left">
            <thead>
              <tr className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#003d4d]">
                <th className="px-4 py-2">Video</th>
                <th className="px-4 py-2">Product</th>
                <th className="px-4 py-2">Price</th>
                <th className="px-4 py-2">Order</th>
                <th className="px-4 py-2">Visible</th>
                <th className="px-4 py-2 text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <TableLoaderRow colSpan={6} />
              ) : videos.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-16 text-center text-sm font-semibold uppercase tracking-wider text-gray-400">
                    No brand videos yet
                  </td>
                </tr>
              ) : (
                videos.map((video) => (
                  <tr key={video.id}>
                    <td className="rounded-l-2xl bg-gray-50/50 px-4 py-3">
                      {video.video?.url ? (
                        <video
                          src={resolveMediaUrl(video.video.url)}
                          className="h-24 w-14 rounded-lg bg-black object-cover"
                          muted
                          playsInline
                          preload="metadata"
                        />
                      ) : (
                        <span className="text-xs text-gray-400">No file</span>
                      )}
                    </td>
                    <td className="bg-gray-50/50 px-4 py-3 text-sm font-bold text-gray-900">
                      {video.product?.name || 'Product unavailable'}
                    </td>
                    <td className="bg-gray-50/50 px-4 py-3 text-sm font-semibold text-gray-800">
                      {typeof video.product?.price === 'number'
                        ? `₹${video.product.price.toLocaleString('en-IN')}`
                        : '—'}
                      {video.variantName ? (
                        <span className="mt-1 block text-xs font-medium text-gray-500">
                          {video.product?.variantName || video.variantName}
                        </span>
                      ) : (
                        <span className="mt-1 block text-xs font-medium text-gray-500">Lowest price</span>
                      )}
                    </td>
                    <td className="bg-gray-50/50 px-4 py-3 text-sm font-bold">{video.sortOrder}</td>
                    <td className="bg-gray-50/50 px-4 py-3">
                      <button
                        type="button"
                        disabled={updatingId === video.id}
                        onClick={() => handleToggle(video)}
                        className={`rounded-full px-3 py-1 text-xs font-bold ${
                          video.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-200 text-gray-600'
                        }`}
                      >
                        {video.isActive ? 'Shown' : 'Hidden'}
                      </button>
                    </td>
                    <td className="rounded-r-2xl bg-gray-50/50 px-4 py-3 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedVideo(video);
                            setIsFormOpen(true);
                          }}
                          className="rounded-lg p-2 text-gray-500 hover:bg-white hover:text-[#003d4d]"
                          title="Edit"
                        >
                          <Edit2 size={18} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setVideoToDelete(video)}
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
        <BrandVideoForm
          video={selectedVideo}
          onClose={() => setIsFormOpen(false)}
          onSaved={() => {
            setIsFormOpen(false);
            showNotification('success', selectedVideo ? 'Brand video updated.' : 'Brand video added.');
            loadVideos(currentPage);
          }}
          onSubmitForm={(input) =>
            selectedVideo
              ? brandVideoService.update(selectedVideo.id, input)
              : brandVideoService.create(input)
          }
        />
      )}

      {videoToDelete && (
        <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-3xl bg-white p-6">
            <h2 className="text-lg font-bold text-[#003d4d]">Delete this video?</h2>
            <p className="mt-2 text-sm text-gray-600">
              {videoToDelete.product?.name || 'This reel'} will be removed from the website.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button type="button" onClick={() => setVideoToDelete(null)} className="px-4 py-2 text-sm font-semibold">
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

export default BrandVideos;
