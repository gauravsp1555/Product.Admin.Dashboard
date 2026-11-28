"use client";

import type { Product } from "@/types/product";

interface ProductListProps {
  products: Product[];
  isLoading: boolean;
  error: string;
  hasActiveFilters: boolean;
  onRetry: () => void;
  onClearFilters: () => void;
  onSelectProduct: (id: number) => void;
  onEdit: (product: Product) => void;
  onDelete: (product: Product) => void;
}

export default function ProductList({
  products,
  isLoading,
  error,
  hasActiveFilters,
  onRetry,
  onClearFilters,
  onSelectProduct,
  onEdit,
  onDelete,
}: ProductListProps) {
  if (error) {
    return (
      <div className="bg-white p-8 rounded-lg shadow-sm border border-red-200 text-center">
        <p className="text-red-600 font-medium mb-4">{error}</p>
        <button
          type="button"
          onClick={onRetry}
          className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-md transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }

  if (!isLoading && products.length === 0) {
    return (
      <div className="bg-white p-10 rounded-lg shadow-sm border border-gray-200 text-center">
        <p className="text-gray-900 font-semibold text-base mb-1">No products found</p>
        <p className="text-gray-500 text-sm mb-4">
          {hasActiveFilters
            ? "Try adjusting your search query or category filter."
            : "There are no products available on this page."}
        </p>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={onClearFilters}
            className="px-4 py-2 text-sm font-medium text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-md transition-colors"
          >
            Clear filters
          </button>
        )}
      </div>
    );
  }

  return (
    <>
      {/* Desktop Table */}
      <div className="hidden md:block bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden relative">
        {isLoading && (
          <div className="absolute inset-0 bg-white/60 flex items-center justify-center z-10">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" />
          </div>
        )}
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Category</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Price</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Rating</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Stock</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {products.map((product) => (
              <tr
                key={product.id}
                onClick={() => onSelectProduct(product.id)}
                className="hover:bg-gray-50 cursor-pointer transition-colors"
              >
                <td className="px-6 py-4 flex items-center gap-3">
                  <img
                    src={product.thumbnail || "https://cdn.dummyjson.com/product-images/1/thumbnail.jpg"}
                    alt={product.title}
                    className="w-10 h-10 rounded-md object-cover bg-gray-100 shrink-0"
                  />
                  <span className="text-sm font-medium text-gray-900">{product.title}</span>
                </td>
                <td className="px-6 py-4 text-sm text-gray-500">{product.category}</td>
                <td className="px-6 py-4 text-sm text-gray-900">${Number(product.price).toFixed(2)}</td>
                <td className="px-6 py-4 text-sm text-amber-600 font-medium">
                  ★ {Number(product.rating ?? 0).toFixed(1)}
                </td>
                <td className="px-6 py-4 text-sm text-gray-500">{product.stock}</td>
                <td className="px-6 py-4 text-right text-sm font-medium whitespace-nowrap">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onEdit(product);
                    }}
                    className="text-indigo-600 hover:text-indigo-900 mr-4"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete(product);
                    }}
                    className="text-red-600 hover:text-red-900"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="grid grid-cols-1 gap-4 md:hidden relative">
        {isLoading && (
          <div className="absolute inset-0 bg-white/60 flex items-center justify-center z-10 min-h-32">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" />
          </div>
        )}
        {products.map((product) => (
          <div
            key={product.id}
            onClick={() => onSelectProduct(product.id)}
            className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 cursor-pointer"
          >
            <div className="flex gap-4">
              <img
                src={product.thumbnail || "https://cdn.dummyjson.com/product-images/1/thumbnail.jpg"}
                alt={product.title}
                className="w-20 h-20 rounded-md object-cover bg-gray-100 shrink-0"
              />
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-medium text-gray-900 truncate">{product.title}</h3>
                <p className="text-xs text-gray-500 mb-2">{product.category}</p>
                <div className="flex flex-wrap items-center justify-between gap-2 mt-2">
                  <span className="text-sm font-bold text-gray-900">${Number(product.price).toFixed(2)}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium text-amber-600">
                      ★ {Number(product.rating ?? 0).toFixed(1)}
                    </span>
                    <span className="text-xs px-2 py-0.5 bg-green-50 text-green-700 rounded-full">
                      Stock: {product.stock}
                    </span>
                  </div>
                </div>
              </div>
            </div>
            <div className="mt-4 pt-3 border-t border-gray-100 flex justify-end gap-4">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onEdit(product);
                }}
                className="text-sm text-indigo-600 font-medium"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(product);
                }}
                className="text-sm text-red-600 font-medium"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
