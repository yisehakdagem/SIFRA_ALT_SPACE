"use client";

import { useEffect } from "react";

import { cleanErrorMessage } from "@/lib/error-formatter";

interface ModalProps {
  isOpen: boolean;
  title?: string;
  message: string;
  isConfirm?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  confirmText?: string;
  cancelText?: string;
}

export default function Modal({
  isOpen,
  title,
  message,
  isConfirm = false,
  onConfirm,
  onCancel,
  confirmText = "Confirm",
  cancelText = "Cancel"
}: ModalProps) {
  // Prevent scrolling on background when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }
    return () => {
      document.body.style.overflow = "auto";
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
      <div 
        className="bg-white rounded-[12px] shadow-2xl max-w-sm w-full p-6 animate-in fade-in zoom-in duration-200 border border-gray-100 max-h-[90vh] overflow-y-auto"
        role="dialog"
        aria-modal="true"
      >
        {title && (
          <h2 className="text-xl font-bold font-serif text-olive mb-2">{title}</h2>
        )}
        <p className="text-gray-600 mb-8 whitespace-pre-wrap break-words min-w-0 max-w-full [overflow-wrap:anywhere] [word-break:break-word]">
          {cleanErrorMessage(message)}
        </p>
        
        <div className="flex justify-end gap-3">
          {isConfirm ? (
            <>
              <button 
                onClick={onCancel}
                className="px-4 py-2 text-sm font-bold text-gray-600 bg-gray-100 rounded-[6px] hover:bg-gray-200 transition-colors"
              >
                {cancelText}
              </button>
              <button 
                onClick={onConfirm}
                className="px-4 py-2 text-sm font-bold text-white bg-red-600 rounded-[6px] hover:bg-red-700 transition-colors shadow-sm"
              >
                {confirmText}
              </button>
            </>
          ) : (
            <button 
              onClick={onConfirm}
              className="px-6 py-2 text-sm font-bold text-white bg-primary-dark rounded-[6px] hover:opacity-90 transition-opacity shadow-sm"
            >
              OK
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
