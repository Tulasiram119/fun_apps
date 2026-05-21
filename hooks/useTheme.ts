import { useThemeContext } from '../context/ThemeContext';
import { lightThemeColors, darkThemeColors, tokens } from '../theme/tokens';

export function useTheme() {
  const { isDark, toggleTheme } = useThemeContext();

  return {
    colors: isDark ? darkThemeColors : lightThemeColors,
    ...tokens,
    isDark,
    toggleTheme,
  };
}
