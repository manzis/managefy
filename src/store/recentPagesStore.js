import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const useRecentPagesStore = create(
  persist(
    (set) => ({
      recentPages: [],
      addPage: (page) =>
        set((state) => {
          // page: { path, title }
          // Don't add if it's the exact same path as the first one to prevent unnecessary re-renders
          if (state.recentPages.length > 0 && state.recentPages[0].path === page.path) {
            return state;
          }
          const filtered = state.recentPages.filter((p) => p.path !== page.path);
          return { recentPages: [page, ...filtered].slice(0, 2) };
        }),
    }),
    {
      name: 'recent-pages-storage',
    }
  )
);

export default useRecentPagesStore;
