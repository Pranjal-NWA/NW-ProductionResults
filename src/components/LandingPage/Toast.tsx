import { CheckCircle2 } from "lucide-react";
import "./Toast.css";

interface ToastProps {
  message: string;
  onClose: () => void;
}

export default function Toast({
  message,
  onClose,
}: ToastProps) {
  return (
    <div
      className="nw-toast"
      role="status"
      aria-live="polite"
    >
      <CheckCircle2 size={19} aria-hidden="true" />
      <span>{message}</span>

      <button
        type="button"
        onClick={onClose}
        className="nw-toast-close"
        aria-label="Close notification"
      >
        ×
      </button>
    </div>
  );
}