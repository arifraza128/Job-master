import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  ReactNode,
} from 'react';

interface SideMenuContextType {
  isSideMenuOpen: boolean;
  setIsSideMenuOpen: (isOpen: boolean) => void;
  openSideMenu: () => void;
  closeSideMenu: () => void;
  toggleSideMenu: () => void;
}

const SideMenuContext = createContext<SideMenuContextType | undefined>(undefined);

const TOGGLE_GUARD_MS = 160;

export const SideMenuProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isSideMenuOpen, setIsSideMenuOpenState] = useState(false);
  const lastToggleAtRef = useRef<number>(0);

  const setIsSideMenuOpen = useCallback((isOpen: boolean) => {
    setIsSideMenuOpenState((prev) => (prev === isOpen ? prev : isOpen));
  }, []);

  const openSideMenu = useCallback(() => {
    setIsSideMenuOpenState(true);
  }, []);

  const closeSideMenu = useCallback(() => {
    setIsSideMenuOpenState(false);
  }, []);

  const toggleSideMenu = useCallback(() => {
    const now = performance.now();
    if (now - lastToggleAtRef.current < TOGGLE_GUARD_MS) {
      return;
    }
    lastToggleAtRef.current = now;
    setIsSideMenuOpenState((prev) => !prev);
  }, []);

  const value = useMemo(
    () => ({
      isSideMenuOpen,
      setIsSideMenuOpen,
      openSideMenu,
      closeSideMenu,
      toggleSideMenu,
    }),
    [isSideMenuOpen, setIsSideMenuOpen, openSideMenu, closeSideMenu, toggleSideMenu]
  );

  return <SideMenuContext.Provider value={value}>{children}</SideMenuContext.Provider>;
};

export const useSideMenu = () => {
  const context = useContext(SideMenuContext);
  if (!context) {
    throw new Error('useSideMenu must be used within a SideMenuProvider');
  }
  return context;
};
