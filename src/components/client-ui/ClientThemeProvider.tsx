import { CssBaseline, ThemeProvider } from "@mui/material";
import type { ReactNode } from "react";
import clientTheme from "../../clientTheme";

/** Applies the guest-facing "Gốm lam" theme. The admin area keeps the global theme. */
const ClientThemeProvider = ({ children }: { children: ReactNode }) => (
  <ThemeProvider theme={clientTheme}>
    <CssBaseline />
    {children}
  </ThemeProvider>
);

export default ClientThemeProvider;
