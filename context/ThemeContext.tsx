import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from 'react';
import { Appearance, ColorSchemeName } from 'react-native';

type ThemeContextValue = {
  isDark: boolean;
  toggleTheme: () => void;
};

const ThemeContext = createContext<ThemeContextValue>({
  isDark: false,
  toggleTheme: () => {},
});

export function AppThemeProvider({ children }: { children: React.ReactNode }) {
  // Track system preference
  const [systemScheme, setSystemScheme] = useState<ColorSchemeName>(
    () => Appearance.getColorScheme() ?? 'light'
  );
  // Track manual override preference (null means follow system)
  const [manualScheme, setManualScheme] = useState<ColorSchemeName | null>(null);

  // Keep in sync if the OS theme changes externally
  useEffect(() => {
    const subscription = Appearance.addChangeListener(({ colorScheme }) => {
      setSystemScheme(colorScheme ?? 'light');
    });
    return () => subscription.remove();
  }, []);

  // Determine current effective scheme
  const scheme = manualScheme ?? systemScheme;

  const toggleTheme = useCallback(() => {
    setManualScheme((prevManual) => {
      const currentResolved = prevManual ?? systemScheme;
      return currentResolved === 'dark' ? 'light' : 'dark';
    });
  }, [systemScheme]);

  return (
    <ThemeContext.Provider value={{ isDark: scheme === 'dark', toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useThemeContext = () => useContext(ThemeContext);
