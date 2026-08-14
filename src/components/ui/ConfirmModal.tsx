"use client";

interface ConfirmModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function ConfirmModal({
  isOpen,
  title,
  message,
  confirmLabel = "Confirm",
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4"
      style={{ backgroundColor: "rgba(27,23,18,0.6)" }}
      onClick={onCancel}
    >
      <div
        className="panel w-full max-w-sm md:max-w-md p-6 md:p-8 rounded-none max-h-[calc(100dvh-2rem)] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="display text-3xl md:text-4xl text-[var(--ink)] mb-2">{title}</h2>
        <p className="text-[#6f5f3d] mb-6 text-sm md:text-base leading-relaxed">{message}</p>
        <div className="flex gap-3">
          <button onClick={onCancel} className="btn-outline flex-1 min-h-12 rounded-none">
            Cancel
          </button>
          <button onClick={onConfirm} className="btn-red flex-1 min-h-12 rounded-none">
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
