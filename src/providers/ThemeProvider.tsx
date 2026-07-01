import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { useColorScheme } from "react-native";
import { PaperProvider } from "react-native-paper";
import { darkTheme, lightTheme, type AppTheme } from "@/theme";

type Mode = "light" | "dark" | "system";

interface ThemeState {
  mode: Mode;
  theme: AppTheme;
  setMode: (m: Mode) => void;
}

const ThemeContext = createContext<ThemeState | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const system = useColorScheme();
  const [mode, setMode] = useState<Mode>("system");

  const value = useMemo<ThemeState>(() => {
    const resolved = mode === "system" ? (system ?? "light") : mode;
    return { mode, setMode, theme: resolved === "dark" ? darkTheme : lightTheme };
  }, [mode, system]);

  return (
    <ThemeContext.Provider value={value}>
      <PaperProvider theme={value.theme}>{children}</PaperProvider>
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeState {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside <ThemeProvider>");
  return ctx;
}
