'use client';

import { createContext, useContext, useState } from 'react';

const SelectionContext = createContext();

export function SelectionProvider({ children }) {
  const [selectedIds, setSelectedIds] = useState([]);
  return (
    <SelectionContext.Provider value={{ selectedIds, setSelectedIds }}>
      {children}
    </SelectionContext.Provider>
  );
}

export const useSelection = () => useContext(SelectionContext);
