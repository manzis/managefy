import { create } from 'zustand';

const useTaskStore = create((set) => ({
  task: null,
  loading: false,
  error: null,

  setTask: (task) => set({ task }),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),

  fetchTask: async (id) => {
    set({ loading: true, error: null });
    try {
      const response = await fetch(`/api/tasks/${id}`);
      if (!response.ok) throw new Error(`Failed to fetch task: ${response.statusText}`);
      const data = await response.json();
      set({ task: data, loading: false });
    } catch (err) {
      set({ error: err.message, loading: false });
    }
  },
}));

export default useTaskStore;
