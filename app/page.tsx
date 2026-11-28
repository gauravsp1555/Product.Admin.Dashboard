"use client";

import { Suspense, useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import DeleteConfirmModal from "@/components/DeleteConfirmModal";
import Pagination from "@/components/Pagination";
import ProductFormModal from "@/components/ProductFormModal";
import ProductList from "@/components/ProductList";
import SearchFilterBar from "@/components/SearchFilterBar";
import {
  createProduct,
  deleteProduct,
  getApiErrorMessage,
  getCategories,
  getProducts,
  updateProduct,
} from "@/services/products";
import type { Category, Product, ProductFormValues } from "@/types/product";
import { isRequestCanceled } from "@/utils/axios";

const ALLOWED_LIMITS = [10, 20, 50] as const;
const ALLOWED_SORTS = new Set([
  "price-asc",
  "price-desc",
  "rating-desc",
  "rating-asc",
  "title-asc",
  "title-desc",
]);

function parsePositiveInt(raw: string | null, fallback: number): number {
  if (!raw || !/^\d+$/.test(raw)) return fallback;
  const parsed = Number.parseInt(raw, 10);
  return Number.isFinite(parsed) && parsed >= 1 ? parsed : fallback;
}

function parseLimit(raw: string | null): number {
  const parsed = parsePositiveInt(raw, 10);
  return (ALLOWED_LIMITS as readonly number[]).includes(parsed) ? parsed : 10;
}

function parseSort(raw: string | null): string {
  return raw && ALLOWED_SORTS.has(raw) ? raw : "";
}

const subscribeToStorage = (callback: () => void) => {
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
};
const getTokenSnapshot = () => localStorage.getItem("token");
const getServerTokenSnapshot = () => undefined;

function PageLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" />
    </div>
  );
}

function DashboardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = useSyncExternalStore(subscribeToStorage, getTokenSnapshot, getServerTokenSnapshot);

  // Sanitized URL-driven query state
  const urlPage = parsePositiveInt(searchParams.get("page"), 1);
  const urlLimit = parseLimit(searchParams.get("limit"));
  const urlSearch = searchParams.get("search") || "";
  const urlCategory = urlSearch ? "" : searchParams.get("category") || "";
  const urlSortBy = parseSort(searchParams.get("sortBy"));

  const [searchInput, setSearchInput] = useState(urlSearch);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [totalItems, setTotalItems] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadTick, setReloadTick] = useState(0);

  // Modal states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formError, setFormError] = useState("");
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);
  const [deleteError, setDeleteError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const activeRequestIdRef = useRef(0);

  const updateUrlParams = useCallback(
    (overrides: {
      page?: number;
      limit?: number;
      search?: string;
      category?: string;
      sortBy?: string;
    }) => {
      const nextPage = overrides.page ?? urlPage;
      const nextLimit = overrides.limit ?? urlLimit;
      const nextSearch = overrides.search !== undefined ? overrides.search : urlSearch;
      const nextCategory =
        nextSearch.trim() !== ""
          ? ""
          : overrides.category !== undefined
            ? overrides.category
            : urlCategory;
      const nextSortBy = overrides.sortBy !== undefined ? overrides.sortBy : urlSortBy;

      const params = new URLSearchParams();
      params.set("page", String(Math.max(1, nextPage)));
      params.set("limit", String(nextLimit));
      if (nextSearch.trim()) params.set("search", nextSearch.trim());
      if (nextCategory) params.set("category", nextCategory);
      if (nextSortBy) params.set("sortBy", nextSortBy);

      router.replace(`/?${params.toString()}`);
    },
    [router, urlCategory, urlLimit, urlPage, urlSearch, urlSortBy]
  );

  // Redirect unauthenticated users
  useEffect(() => {
    if (token === null) {
      router.replace("/login");
    }
  }, [router, token]);

  // Normalize invalid raw URL parameters (e.g. ?page=abc or ?limit=999)
  useEffect(() => {
    if (!token) return;
    const rawPage = searchParams.get("page");
    const rawLimit = searchParams.get("limit");
    const rawSort = searchParams.get("sortBy");
    const rawCategory = searchParams.get("category");

    const needsNormalization =
      (rawPage !== null && String(urlPage) !== rawPage) ||
      (rawLimit !== null && String(urlLimit) !== rawLimit) ||
      (rawSort !== null && urlSortBy !== rawSort) ||
      (Boolean(urlSearch) && Boolean(rawCategory));

    if (needsNormalization) {
      updateUrlParams({});
    }
  }, [searchParams, token, updateUrlParams, urlLimit, urlPage, urlSearch, urlSortBy]);

  // Fetch categories once authenticated
  useEffect(() => {
    if (!token) return;
    const controller = new AbortController();
    getCategories(controller.signal)
      .then((list) => setCategories(list))
      .catch((err) => {
        if (!isRequestCanceled(err)) {
          console.error("Error fetching categories:", err);
        }
      });
    return () => controller.abort();
  }, [token]);

  // Fetch products whenever URL query params change, aborting any stale request
  useEffect(() => {
    if (!token) return;

    const controller = new AbortController();
    const requestId = ++activeRequestIdRef.current;

    const loadProducts = async () => {
      setIsLoading(true);
      setError("");

      try {
        const data = await getProducts({
          page: urlPage,
          limit: urlLimit,
          search: urlSearch,
          category: urlCategory,
          sortBy: urlSortBy,
          signal: controller.signal,
        });

        if (controller.signal.aborted || requestId !== activeRequestIdRef.current) {
          return;
        }

        // Clamp out-of-range page numbers like ?page=999
        const maxPage = Math.max(1, Math.ceil(data.total / urlLimit));
        if (data.total > 0 && urlPage > maxPage) {
          updateUrlParams({ page: maxPage });
          return;
        }

        setProducts(data.products);
        setTotalItems(data.total);
      } catch (err) {
        if (isRequestCanceled(err) || requestId !== activeRequestIdRef.current) {
          return;
        }
        setError(getApiErrorMessage(err, "Failed to fetch products."));
      } finally {
        if (!controller.signal.aborted && requestId === activeRequestIdRef.current) {
          setIsLoading(false);
        }
      }
    };

    loadProducts();

    return () => {
      controller.abort();
    };
  }, [reloadTick, token, updateUrlParams, urlCategory, urlLimit, urlPage, urlSearch, urlSortBy]);

  // Cleanup pending search debounce timer on unmount
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  const handleSearchChange = (value: string) => {
    setSearchInput(value);
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
    debounceTimerRef.current = setTimeout(() => {
      updateUrlParams({ search: value, category: "", page: 1 });
    }, 500);
  };

  const handleCategoryChange = (category: string) => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
    setSearchInput("");
    updateUrlParams({ category, search: "", page: 1 });
  };

  const handleSortChange = (sortBy: string) => {
    updateUrlParams({ sortBy, page: 1 });
  };

  const handleClearFilters = () => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
    setSearchInput("");
    updateUrlParams({ search: "", category: "", sortBy: "", page: 1 });
  };

  const handleOpenForm = (product?: Product) => {
    setFormError("");
    setEditingProduct(product ?? null);
    setIsFormOpen(true);
  };

  const handleFormSubmit = async (values: ProductFormValues) => {
    setIsSubmitting(true);
    setFormError("");
    try {
      if (editingProduct) {
        const updated = await updateProduct(editingProduct.id, values);
        setProducts((prev) =>
          prev.map((p) => (p.id === editingProduct.id ? { ...p, ...updated, ...values } : p))
        );
      } else {
        const created = await createProduct(values);
        const newProduct: Product = {
          ...created,
          title: values.title,
          category: values.category,
          price: values.price,
          stock: values.stock,
          rating: created.rating ?? 0,
          thumbnail:
            created.thumbnail || "https://cdn.dummyjson.com/product-images/1/thumbnail.jpg",
        };
        setProducts((prev) => [newProduct, ...prev]);
        setTotalItems((prev) => prev + 1);
      }
      setIsFormOpen(false);
    } catch (err) {
      setFormError(getApiErrorMessage(err, "Failed to save product. Please try again."));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!productToDelete) return;
    setIsSubmitting(true);
    setDeleteError("");
    try {
      await deleteProduct(productToDelete.id);
      setProducts((prev) => prev.filter((p) => p.id !== productToDelete.id));
      setTotalItems((prev) => Math.max(0, prev - 1));
      setProductToDelete(null);
    } catch (err) {
      setDeleteError(getApiErrorMessage(err, "Failed to delete product. Please try again."));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    router.replace("/login");
  };

  if (!token) {
    return <PageLoader />;
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8 relative">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
          <h1 className="text-2xl font-bold text-gray-900">Products Dashboard</h1>
          <div className="flex gap-4 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => handleOpenForm()}
              className="flex-1 sm:flex-none px-4 py-2 text-sm text-white bg-indigo-600 hover:bg-indigo-700 rounded-md transition-colors shadow-sm font-medium"
            >
              + Add Product
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="px-4 py-2 text-sm text-red-600 bg-red-50 hover:bg-red-100 rounded-md transition-colors font-medium"
            >
              Logout
            </button>
          </div>
        </div>

        <SearchFilterBar
          searchValue={searchInput}
          selectedCategory={urlCategory}
          sortBy={urlSortBy}
          categories={categories}
          onSearchChange={handleSearchChange}
          onCategoryChange={handleCategoryChange}
          onSortChange={handleSortChange}
        />

        <ProductList
          products={products}
          isLoading={isLoading}
          error={error}
          hasActiveFilters={Boolean(urlSearch || urlCategory || urlSortBy)}
          onRetry={() => setReloadTick((t) => t + 1)}
          onClearFilters={handleClearFilters}
          onSelectProduct={(id) => router.push(`/products/${id}`)}
          onEdit={(product) => handleOpenForm(product)}
          onDelete={(product) => {
            setDeleteError("");
            setProductToDelete(product);
          }}
        />

        {!error && (
          <Pagination
            currentPage={urlPage}
            limit={urlLimit}
            totalItems={totalItems}
            itemsOnPage={products.length}
            isLoading={isLoading}
            onPageChange={(page) => updateUrlParams({ page })}
            onLimitChange={(limit) => updateUrlParams({ limit, page: 1 })}
          />
        )}
      </div>

      {isFormOpen && (
        <ProductFormModal
          key={editingProduct ? `edit-${editingProduct.id}` : "create-product"}
          editingProduct={editingProduct}
          categories={categories}
          isSubmitting={isSubmitting}
          submitError={formError}
          onClose={() => setIsFormOpen(false)}
          onSubmit={handleFormSubmit}
        />
      )}

      <DeleteConfirmModal
        product={productToDelete}
        isSubmitting={isSubmitting}
        error={deleteError}
        onCancel={() => {
          setDeleteError("");
          setProductToDelete(null);
        }}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
}

export default function Dashboard() {
  return (
    <Suspense fallback={<PageLoader />}>
      <DashboardContent />
    </Suspense>
  );
}
