import { create } from 'zustand';

export interface ToastMessage {
  title: string;
  body: string;
}

interface ToastState {
  message: ToastMessage | null;
  show: (message: ToastMessage) => void;
  hide: () => void;
}

/**
 * Store para el banner de notificación in-app (reemplaza al Alert nativo).
 * Se dispara desde fcm.ts cuando llega un push en primer plano.
 */
export const useToastStore = create<ToastState>((set) => ({
  message: null,
  show: (message) => set({ message }),
  hide: () => set({ message: null }),
}));
