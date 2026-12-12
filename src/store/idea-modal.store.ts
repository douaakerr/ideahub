import { create } from "zustand";

interface IdeaModalState {
  isOpen: boolean;
  successMessage: string | null;
  open: () => void;
  close: () => void;
  setSuccessMessage: (message: string | null) => void;
}

export const useIdeaModalStore = create<IdeaModalState>((set) => ({
  isOpen: false,
  successMessage: null,
  open: () => set({ isOpen: true }),
  close: () => set({ isOpen: false }),
  setSuccessMessage: (message) => set({ successMessage: message }),
}));
