import { MD3DarkTheme, MD3LightTheme } from "react-native-paper";

export const lightTheme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: "#0F766E",
    background: "#FFFFFF",
    surface: "#F8FAFC",
  },
};

export const darkTheme = {
  ...MD3DarkTheme,
  colors: {
    ...MD3DarkTheme.colors,
    primary: "#2DD4BF",
    background: "#0F172A",
    surface: "#1E293B",
  },
};

export type AppTheme = typeof lightTheme;
