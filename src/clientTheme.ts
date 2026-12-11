import { createTheme } from "@mui/material/styles";

/** "Gốm lam" palette – porcelain glaze, cobalt glaze and ink. Used only by guest-facing layouts. */
export const glaze = {
  bg: "#F4F1E8",
  card: "#FBFAF6",
  white: "#FFFFFF",
  cobalt: "#1A2F7A",
  cobaltLight: "#2C4AA8",
  ink: "#141B36",
  muted: "#4A5372",
  line: "#C8CCDA",
  lineSoft: "#E3E1D8",
  lineCool: "#DCDFEA",
  dashed: "#8A93B0",
  info: "#EEF1FA",
  error: "#A3271B",
  errorBg: "#FBF1EF",
  success: "#22603F",
  successBg: "#E8F2EC",
  neutralBg: "#EFEDE6",
} as const;

export const serif = `"Noto Serif Display", Georgia, serif`;
export const sans = `"Be Vietnam Pro", system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif`;

const clientTheme = createTheme({
  palette: {
    primary: { main: glaze.cobalt, dark: glaze.ink, light: glaze.info, contrastText: glaze.bg },
    secondary: { main: glaze.cobaltLight, contrastText: glaze.white },
    text: { primary: glaze.ink, secondary: glaze.muted },
    background: { default: glaze.bg, paper: glaze.card },
    divider: glaze.line,
    success: { main: glaze.success },
    error: { main: glaze.error },
    warning: { main: "#8A6116" },
    rating: { main: glaze.cobalt },
  },
  shape: { borderRadius: 14 },
  typography: {
    fontFamily: sans,
    h1: { fontFamily: serif, fontWeight: 300, fontSize: "clamp(2.5rem, 6vw, 4.5rem)", lineHeight: 1.04, letterSpacing: "-0.03em" },
    h2: { fontFamily: serif, fontWeight: 300, fontSize: "clamp(2rem, 4.4vw, 3rem)", lineHeight: 1.08, letterSpacing: "-0.02em" },
    h3: { fontFamily: serif, fontWeight: 400, fontSize: "clamp(1.5rem, 3vw, 2rem)", lineHeight: 1.15 },
    h4: { fontFamily: serif, fontWeight: 400, fontSize: "1.625rem", lineHeight: 1.2 },
    h5: { fontFamily: serif, fontWeight: 400, fontSize: "1.375rem", lineHeight: 1.25 },
    h6: { fontFamily: serif, fontWeight: 400, fontSize: "1.2rem", lineHeight: 1.3 },
    button: { fontWeight: 600, textTransform: "none", fontSize: "0.95rem" },
    overline: { fontWeight: 600, fontSize: "0.75rem", letterSpacing: "0.18em", lineHeight: 1.5, textTransform: "uppercase" },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: { body: { backgroundColor: glaze.bg, color: glaze.ink } },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: { minHeight: 48, borderRadius: 16, paddingInline: 22 },
        sizeLarge: { minHeight: 56, paddingInline: 28, fontSize: "1rem" },
        sizeSmall: { minHeight: 40, borderRadius: 12, paddingInline: 14 },
        containedPrimary: { color: glaze.bg, "&:hover": { backgroundColor: glaze.ink } },
        outlined: { borderColor: glaze.line, color: glaze.ink, "&:hover": { borderColor: glaze.cobalt, backgroundColor: "transparent" } },
        outlinedPrimary: { borderColor: glaze.cobalt, color: glaze.cobalt },
        outlinedError: { borderColor: glaze.error, color: glaze.error },
        text: { paddingInline: 8 },
      },
    },
    MuiIconButton: { styleOverrides: { root: { width: 48, height: 48 } } },
    MuiPaper: { styleOverrides: { root: { backgroundImage: "none" } } },
    MuiCard: {
      defaultProps: { elevation: 0 },
      styleOverrides: { root: { borderRadius: 22, border: `1px solid ${glaze.line}`, backgroundColor: glaze.card } },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 14,
          backgroundColor: glaze.white,
          "& .MuiOutlinedInput-notchedOutline": { borderColor: glaze.line },
          "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: glaze.dashed },
          "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: glaze.cobalt, borderWidth: 1.5 },
          "&.Mui-error .MuiOutlinedInput-notchedOutline": { borderColor: glaze.error, borderWidth: 1.5 },
        },
        input: { paddingBlock: 16, fontSize: 16 },
      },
    },
    MuiInputLabel: { styleOverrides: { root: { color: glaze.muted } } },
    MuiFormHelperText: { styleOverrides: { root: { marginLeft: 2, fontSize: 13 } } },
    MuiChip: { styleOverrides: { root: { borderRadius: 999, fontWeight: 600 } } },
    MuiDialog: {
      styleOverrides: {
        paper: { borderRadius: 22, border: `1px solid ${glaze.cobalt}`, backgroundColor: glaze.card, boxShadow: "0 30px 80px rgba(20,27,54,.25)" },
      },
    },
    MuiDialogTitle: { styleOverrides: { root: { fontFamily: serif, fontWeight: 400, fontSize: "1.75rem" } } },
    MuiBackdrop: { styleOverrides: { root: { backgroundColor: "rgba(20,27,54,.55)" } } },
    MuiTab: { styleOverrides: { root: { textTransform: "none", fontWeight: 500, fontSize: "1rem", minHeight: 52 } } },
    MuiTabs: { styleOverrides: { indicator: { backgroundColor: glaze.cobalt, height: 2 } } },
    MuiLink: {
      styleOverrides: { root: { color: "inherit", textDecoration: "none", "&:hover": { color: glaze.cobalt } } },
    },
    MuiSkeleton: { styleOverrides: { root: { backgroundColor: "rgba(26,47,122,.08)" } } },
    MuiAlert: { styleOverrides: { root: { borderRadius: 14 } } },
  },
});

export default clientTheme;
