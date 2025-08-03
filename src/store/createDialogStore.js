// store/createDialogStore.js
import { create } from 'zustand';

const useCreateDialogStore = create((set) => ({
  isOpen: false,
  openDialog: () => set({ isOpen: true }),
  closeDialog: () => set({ isOpen: false }),
}));

export default useCreateDialogStore;
