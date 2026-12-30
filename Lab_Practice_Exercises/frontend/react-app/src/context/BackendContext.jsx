import { createContext, useContext, useMemo, useState } from 'react';
import { backendPresets, getApiBaseUrl, saveApiBaseUrl } from '../api';

const BackendContext = createContext(null);

export function BackendProvider({ children }) {
  const [baseUrl, setBaseUrl] = useState(getApiBaseUrl);
  const mode = Object.entries(backendPresets).find(([, url]) => url === baseUrl)?.[0] || 'spring';
  const selectMode = (nextMode) => {
    const nextUrl = saveApiBaseUrl(backendPresets[nextMode]);
    setBaseUrl(nextUrl);
  };
  const value = useMemo(() => ({ baseUrl, mode, selectMode }), [baseUrl, mode]);
  return <BackendContext.Provider value={value}>{children}</BackendContext.Provider>;
}

export const useBackend = () => useContext(BackendContext);
