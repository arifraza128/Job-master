import React, { createContext, useContext, useEffect, ReactNode } from 'react';

interface ThemeContextType {
  isDark: boolean;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

interface ThemeProviderProps {
  children: ReactNode;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  // Always use light theme - dark mode disabled
  const isDark = false;

  useEffect(() => {
    // Always apply light theme
    document.documentElement.classList.remove('dark');
    
    // Save to localStorage
    localStorage.setItem('theme', 'light');
  }, []);

  const toggleTheme = () => {
    // No-op: theme toggle disabled, always light theme
  };

  return (
    <ThemeContext.Provider value={{ isDark, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

