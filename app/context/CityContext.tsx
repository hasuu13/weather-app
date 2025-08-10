import React, { createContext, ReactNode, useContext, useState } from 'react';

interface CityContextType {
  city: string;
  setCity: (city: string) => void;
}

// Create the context with initial undefined
const CityContext = createContext<CityContextType | undefined>(undefined);

// ✅ Default export for provider
export default function CityProvider({ children }: { children: ReactNode }) {
  const [city, setCity] = useState('Lahore'); // Default city

  return (
    <CityContext.Provider value={{ city, setCity }}>
      {children}
    </CityContext.Provider>
  );
}

// ✅ Custom hook to safely use context
export function useCity(): CityContextType {
  const context = useContext(CityContext);
  if (!context) {
    throw new Error('useCity must be used within a CityProvider');
  }
  return context;
}
