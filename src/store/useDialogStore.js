// store/useDialogStore.js
import { create } from 'zustand';

const useDialogStore = create((set) => ({
  isDialogOpen: false,
  initialTab: 'task',
  openDialog: (tab = 'task') => set({ isDialogOpen: true, initialTab: tab }),
  closeDialog: () => set({ isDialogOpen: false }),
}));

export default useDialogStore;
