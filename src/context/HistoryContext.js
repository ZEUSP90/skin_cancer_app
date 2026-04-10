import React, { createContext, useContext, useState } from 'react';

const HistoryContext = createContext();

export function HistoryProvider({ children }) {
  const [scans, setScans] = useState([]);
  const addScan = (scan) => setScans(prev => [{ ...scan, id: Date.now().toString() }, ...prev]);
  return (
    <HistoryContext.Provider value={{ scans, addScan }}>
      {children}
    </HistoryContext.Provider>
  );
}

export const useHistory = () => useContext(HistoryContext);
