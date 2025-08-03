'use client';
import { createContext, useContext, useState } from 'react';

const ActiveNavContext = createContext();

export function ActiveNavProvider({ children }) {
  const [activePath, setActivePath] = useState('');

  return (
    <ActiveNavContext.Provider value={{ activePath, setActivePath }}>
      {children}
    </ActiveNavContext.Provider>
  );
}

export function useActiveNav() {
  return useContext(ActiveNavContext);
}
