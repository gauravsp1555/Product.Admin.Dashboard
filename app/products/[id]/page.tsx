"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { useParams, useRouter } from "next/navigation";
import { getApiErrorMessage, getApiErrorStatus, getProductById } from "@/services/products";
import type { ProductDetail } from "@/types/product";
import { isRequestCanceled } from "@/utils/axios";

const subscribeToStorage = (callback: () => void) => {
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
};
const getTokenSnapshot = () => localStorage.getItem("token");
const getServerTokenSnapshot = () => undefined;

export default function ProductDetails() {
  const params = useParams();
  const router = useRouter();
  const rawId = params?.id;
  const id = Array.isArray(rawId) ? rawId[0] : rawId;
  const token = useSyncExternalStore(subscribeToStorage, getTokenSnapshot, getServerTokenSnapshot);

  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [isNotFound, setIsNotFound] = useState(false);
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    if (token === null) {
      router.replace("/login");
    }
  }, [router, token]);

  useEffect(() => {
    if (!token || !id) return;

    const controller = new AbortController();

    const loadProduct = async () => {
      setIsLoading(true);
      setError("");
      setIsNotFound(false);

      try {
        const data = await getProductById(id, controller.signal);
        if (!controller.signal.aborted) {
          setProduct(data);
          setSelectedImageIndex(0);
        }
      } catch (err) {
        if (isRequestCanceled(err)) return;
        const status = getApiErrorStatus(err);
        if (status === 404 || status === 400) {
          setIsNotFound(true);
          setError("Product not found. The ID you entered is invalid or does not exist.");
        } else {
          setError(getApiErrorMessage(err, "Failed to fetch product details."));
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    loadProduct();

    return () => {
      controller.abort();
    };
  }, [id, reloadTick, token]);

  if (!token || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 p-4">
        <div className="bg-white p-8 rounded-lg shadow-sm border border-gray-200 text-center max-w-md w-full">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            {isNotFound ? "Product Not Found" : "Unable to Load Product"}
          </h2>
          <p className="text-gray-500 mb-6">{error || "Product not found."}</p>
          <div className="flex justify-center gap-3">
            {!isNotFound && (
              <button
                type="button"
                onClick={() => setReloadTick((t) => t + 1)}
                className="px-4 py-2 bg-gray-100 text-gray-800 rounded-md hover:bg-gray-200 transition-colors font-medium"
              >
                Retry
              </button>
            )}
            <button
              type="button"
              onClick={() => router.push("/")}
              className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors font-medium"
            >
              Go Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  const galleryImages =
    product.images && product.images.length > 0
      ? product.images
      : product.thumbnail
        ? [product.thumbnail]
        : [];
  const activeImage = galleryImages[selectedImageIndex] || galleryImages[0];

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <button
          type="button"
          onClick={() => router.push("/")}
          className="mb-6 inline-flex items-center text-sm font-medium text-gray-600 hover:text-indigo-600 transition-colors"
        >
          &larr; Back to Dashboard
        </button>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <div className="md:flex">
            {/* Images Gallery Section */}
            <div className="md:w-1/2 p-6 bg-gray-50 flex flex-col items-center justify-center border-b md:border-b-0 md:border-r border-gray-200 gap-4">
              {activeImage ? (
                <img
                  src={activeImage}
                  alt={product.title}
                  className="max-h-80 w-full object-contain rounded-md"
                />
              ) : (
                <div className="h-64 w-full flex items-center justify-center text-sm text-gray-400 bg-gray-100 rounded-md">
                  No image available
                </div>
              )}

              {galleryImages.length > 1 && (
                <div className="flex flex-wrap justify-center gap-2">
                  {galleryImages.map((imgUrl, idx) => (
                    <button
                      key={`${imgUrl}-${idx}`}
                      type="button"
                      onClick={() => setSelectedImageIndex(idx)}
                      className={`p-1 rounded-md border transition-colors ${
                        idx === selectedImageIndex
                          ? "border-indigo-600 ring-2 ring-indigo-200"
                          : "border-gray-200 hover:border-gray-400"
                      }`}
                    >
                      <img
                        src={imgUrl}
                        alt={`${product.title} view ${idx + 1}`}
                        className="w-14 h-14 object-cover rounded"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Details Section */}
            <div className="md:w-1/2 p-6 md:p-8">
              {product.category && (
                <span className="inline-block text-xs font-medium uppercase tracking-wide text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full mb-2">
                  {product.category}
                </span>
              )}
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">{product.title}</h1>
              <div className="flex items-center gap-4 mb-4">
                <p className="text-3xl font-bold text-indigo-600">${Number(product.price).toFixed(2)}</p>
                {typeof product.rating === "number" && (
                  <span className="text-sm font-medium text-amber-600">
                    ★ {product.rating.toFixed(1)}
                  </span>
                )}
              </div>

              <div className="text-gray-600 mb-6 text-sm md:text-base leading-relaxed">
                <p>{product.description}</p>
              </div>

              {/* Reviews Section */}
              <div className="border-t border-gray-200 pt-6 mt-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Customer Reviews</h3>
                {product.reviews && product.reviews.length > 0 ? (
                  <div className="space-y-4 max-h-64 overflow-y-auto pr-2">
                    {product.reviews.map((review, idx) => (
                      <div key={idx} className="bg-gray-50 p-4 rounded-md border border-gray-100">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-medium text-gray-900 text-sm">{review.reviewerName}</span>
                          <span className="text-amber-500 text-sm">★ {review.rating}</span>
                        </div>
                        <p className="text-gray-600 text-sm">{review.comment}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-sm">No reviews yet.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
