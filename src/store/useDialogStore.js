// store/useDialogStore.js
import { create } from 'zustand';

const useDialogStore = create((set) => ({
  isDialogOpen: false,
  openDialog: () => set({ isDialogOpen: true }),
  closeDialog: () => set({ isDialogOpen: false }),
}));

export default useDialogStore;
