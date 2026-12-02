import {create} from 'zustand';

export type ToastTone = 'neutral' | 'success' | 'warning';

interface Toast {
    message: string;
    tone: ToastTone;
}

export interface ToastState {
    toast: Toast | null;
}

export const useToastStore = create<ToastState>(() => ({
    toast: null,
}));
