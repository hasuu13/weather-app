import React, { createContext, ReactNode, useContext, useState } from 'react';

type Unit = 'celsius' | 'fahrenheit';

interface UnitContextProps {
  unit: Unit;
  toggleUnit: () => void;
  convertTemp: (temp: number) => number;
}

// Create context
const UnitContext = createContext<UnitContextProps>({
  unit: 'celsius',
  toggleUnit: () => {},
  convertTemp: temp => temp,
});

// ✅ Provide as default export
export default function UnitProvider({ children }: { children: ReactNode }) {
  const [unit, setUnit] = useState<Unit>('celsius');

  const toggleUnit = () => {
    setUnit(prev => (prev === 'celsius' ? 'fahrenheit' : 'celsius'));
  };

  const convertTemp = (temp: number): number => {
    return unit === 'celsius' ? temp : (temp * 9) / 5 + 32;
  };

  return (
    <UnitContext.Provider value={{ unit, toggleUnit, convertTemp }}>
      {children}
    </UnitContext.Provider>
  );
}

// ✅ Hook for usage
export function useUnit() {
  return useContext(UnitContext);
}
