import React, { createContext, useContext, useState, ReactNode } from 'react';

interface SideMenuContextType {
  isSideMenuOpen: boolean;
  setIsSideMenuOpen: (isOpen: boolean) => void;
  toggleSideMenu: () => void;
}

const SideMenuContext = createContext<SideMenuContextType | undefined>(undefined);

export const SideMenuProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isSideMenuOpen, setIsSideMenuOpen] = useState(false);

  const toggleSideMenu = () => {
    setIsSideMenuOpen(prev => !prev);
  };

  return (
    <SideMenuContext.Provider value={{ isSideMenuOpen, setIsSideMenuOpen, toggleSideMenu }}>
      {children}
    </SideMenuContext.Provider>
  );
};

export const useSideMenu = () => {
  const context = useContext(SideMenuContext);
  if (!context) {
    throw new Error('useSideMenu must be used within a SideMenuProvider');
  }
  return context;
};




