"use client";

import { useEffect, useRef } from "react";
import { useLocale } from "next-intl";
import { X } from "lucide-react";
import TeacherAuthForm from "./auth/TeacherAuthForm";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function AuthModal({ isOpen, onClose, onSuccess }: AuthModalProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const hi = useLocale() === "hi";
  useEffect(() => {
    const element = dialog.current;
    if (!element || !isOpen) return;
    element.showModal();
    return () => element.close();
  }, [isOpen]);

  if (!isOpen) return null;
  return (
    <dialog ref={dialog} onCancel={onClose} aria-label={hi ? "शिक्षक लॉग इन" : "Teacher sign in"}
      className="m-auto max-h-[92dvh] w-[94%] max-w-md overflow-y-auto rounded-3xl bg-transparent p-0 backdrop:bg-black/60">
      <button type="button" onClick={onClose} aria-label={hi ? "बंद करें" : "Close"}
        className="absolute right-3 top-3 rounded-full p-3 hover:bg-green-50"><X size={20} /></button>
      <TeacherAuthForm mode="login" onNavigate={onClose} onSuccess={() => { onClose(); onSuccess(); }} />
    </dialog>
  );
}
