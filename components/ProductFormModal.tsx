"use client";

import { useRef, useState } from "react";
import type { Category, Product, ProductFormValues } from "@/types/product";

interface ProductFormModalProps {
  editingProduct: Product | null;
  categories: Category[];
  isSubmitting: boolean;
  submitError: string;
  onClose: () => void;
  onSubmit: (values: ProductFormValues) => Promise<void>;
}

interface FieldErrors {
  title?: string;
  category?: string;
  price?: string;
  stock?: string;
}

export default function ProductFormModal({
  editingProduct,
  categories,
  isSubmitting,
  submitError,
  onClose,
  onSubmit,
}: ProductFormModalProps) {
  const [title, setTitle] = useState(editingProduct?.title ?? "");
  const [category, setCategory] = useState(editingProduct?.category ?? "");
  const [price, setPrice] = useState(editingProduct ? String(editingProduct.price) : "");
  const [stock, setStock] = useState(editingProduct ? String(editingProduct.stock) : "");
  const [errors, setErrors] = useState<FieldErrors>({});
  const submitLockRef = useRef(false);

  const hasCurrentCategoryInList =
    !category || categories.some((cat) => cat.slug === category);

  const validate = (): ProductFormValues | null => {
    const nextErrors: FieldErrors = {};
    const trimmedTitle = title.trim();
    const trimmedCategory = category.trim();
    const parsedPrice = Number(price);
    const parsedStock = Number(stock);

    if (trimmedTitle.length < 2) {
      nextErrors.title = "Title must be at least 2 characters.";
    }
    if (!trimmedCategory) {
      nextErrors.category = "Category is required.";
    }
    if (price.trim() === "" || !Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      nextErrors.price = "Price must be a valid number greater than 0.";
    }
    if (
      stock.trim() === "" ||
      !Number.isFinite(parsedStock) ||
      !Number.isInteger(parsedStock) ||
      parsedStock < 0
    ) {
      nextErrors.stock = "Stock must be a whole number (0 or greater).";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return null;
    }

    return {
      title: trimmedTitle,
      category: trimmedCategory,
      price: Number(parsedPrice.toFixed(2)),
      stock: parsedStock,
    };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitLockRef.current || isSubmitting) return;

    const validated = validate();
    if (!validated) return;

    submitLockRef.current = true;
    try {
      await onSubmit(validated);
    } finally {
      submitLockRef.current = false;
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg p-6 w-full max-w-md shadow-xl">
        <h2 className="text-xl font-bold mb-4 text-gray-900">
          {editingProduct ? "Edit Product" : "Add New Product"}
        </h2>

        {submitError && (
          <div className="mb-4 p-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded-md">
            {submitError}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label htmlFor="product-title" className="block text-sm font-medium text-gray-700 mb-1">
              Title
            </label>
            <input
              id="product-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }));
              }}
              className="w-full p-2 border border-gray-300 rounded-md text-gray-900 outline-none focus:ring-2 focus:ring-indigo-500"
            />
            {errors.title && <p className="mt-1 text-xs text-red-600">{errors.title}</p>}
          </div>

          <div>
            <label htmlFor="product-category" className="block text-sm font-medium text-gray-700 mb-1">
              Category
            </label>
            {categories.length > 0 ? (
              <select
                id="product-category"
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                  if (errors.category) setErrors((prev) => ({ ...prev, category: undefined }));
                }}
                className="w-full p-2 border border-gray-300 rounded-md text-gray-900 bg-white outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="">Select a category</option>
                {!hasCurrentCategoryInList && (
                  <option value={category}>{category}</option>
                )}
                {categories.map((cat) => (
                  <option key={cat.slug} value={cat.slug}>
                    {cat.name}
                  </option>
                ))}
              </select>
            ) : (
              <input
                id="product-category"
                type="text"
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                  if (errors.category) setErrors((prev) => ({ ...prev, category: undefined }));
                }}
                className="w-full p-2 border border-gray-300 rounded-md text-gray-900 outline-none focus:ring-2 focus:ring-indigo-500"
              />
            )}
            {errors.category && <p className="mt-1 text-xs text-red-600">{errors.category}</p>}
          </div>

          <div className="flex gap-4">
            <div className="flex-1">
              <label htmlFor="product-price" className="block text-sm font-medium text-gray-700 mb-1">
                Price ($)
              </label>
              <input
                id="product-price"
                type="number"
                min="0.01"
                step="0.01"
                value={price}
                onChange={(e) => {
                  setPrice(e.target.value);
                  if (errors.price) setErrors((prev) => ({ ...prev, price: undefined }));
                }}
                className="w-full p-2 border border-gray-300 rounded-md text-gray-900 outline-none focus:ring-2 focus:ring-indigo-500"
              />
              {errors.price && <p className="mt-1 text-xs text-red-600">{errors.price}</p>}
            </div>

            <div className="flex-1">
              <label htmlFor="product-stock" className="block text-sm font-medium text-gray-700 mb-1">
                Stock
              </label>
              <input
                id="product-stock"
                type="number"
                min="0"
                step="1"
                value={stock}
                onChange={(e) => {
                  setStock(e.target.value);
                  if (errors.stock) setErrors((prev) => ({ ...prev, stock: undefined }));
                }}
                className="w-full p-2 border border-gray-300 rounded-md text-gray-900 outline-none focus:ring-2 focus:ring-indigo-500"
              />
              {errors.stock && <p className="mt-1 text-xs text-red-600">{errors.stock}</p>}
            </div>
          </div>

          <div className="flex justify-end gap-3 mt-6">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 text-white bg-indigo-600 rounded-md hover:bg-indigo-700 disabled:opacity-50"
            >
              {isSubmitting ? "Saving..." : "Save Product"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
