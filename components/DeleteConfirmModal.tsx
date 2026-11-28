"use client";

import { useRef } from "react";
import type { Product } from "@/types/product";

interface DeleteConfirmModalProps {
  product: Product | null;
  isSubmitting: boolean;
  error: string;
  onCancel: () => void;
  onConfirm: () => Promise<void>;
}

export default function DeleteConfirmModal({
  product,
  isSubmitting,
  error,
  onCancel,
  onConfirm,
}: DeleteConfirmModalProps) {
  const lockRef = useRef(false);

  if (!product) return null;

  const handleConfirm = async () => {
    if (lockRef.current || isSubmitting) return;
    lockRef.current = true;
    try {
      await onConfirm();
    } finally {
      lockRef.current = false;
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg p-6 w-full max-w-sm shadow-xl text-center">
        <h3 className="text-lg font-bold text-gray-900 mb-2">Delete Product?</h3>
        <p className="text-gray-500 mb-4 text-sm">
          Are you sure you want to delete <span className="font-medium text-gray-800">{product.title}</span>?
        </p>

        {error && (
          <div className="mb-4 p-2.5 text-xs text-red-700 bg-red-50 border border-red-200 rounded-md">
            {error}
          </div>
        )}

        <div className="flex justify-center gap-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className="px-4 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={isSubmitting}
            className="px-4 py-2 text-white bg-red-600 rounded-md hover:bg-red-700 disabled:opacity-50"
          >
            {isSubmitting ? "Deleting..." : "Yes, Delete"}
          </button>
        </div>
      </div>
    </div>
  );
}
