"use client";

import { useEffect } from "react";
import { CheckCircle, AlertCircle, X } from "lucide-react";

interface ToastProps {
  notice: {
    success: boolean;
    message: string;
  } | null;
  onClose: () => void;
}

export function Toast({ notice, onClose }: ToastProps) {
  useEffect(() => {
    if (!notice) return;

    const timer = setTimeout(onClose, 4000);

    return () => clearTimeout(timer);
  }, [notice, onClose]);

  if (!notice) return null;

  return (
    <div
      role={notice.success ? "status" : "alert"}
      aria-live={notice.success ? "polite" : "assertive"}
      className={`absolute top-10 left-1/2 z-50 -translate-x-1/2 flex w-[calc(100%-1rem)] max-w-sm items-start gap-3 rounded-xl border p-4 text-sm shadow-lg transition-colors ${
        notice.success
          ? "bg-green-100 text-green-800 border-green-200"
          : "bg-red-100 text-red-800 border-red-200"
      }`}
    >
      {notice.success ? (
        <CheckCircle size={20} className="shrink-0" />
      ) : (
        <AlertCircle size={20} className="shrink-0" />
      )}

      <p className="flex-1">{notice.message}</p>

      <button
        type="button"
        onClick={onClose}
        aria-label="Close notification"
        className="shrink-0 opacity-70 hover:opacity-100 cursor-pointer focus:outline-none"
      >
        <X size={18} />
      </button>
    </div>
  );
}
