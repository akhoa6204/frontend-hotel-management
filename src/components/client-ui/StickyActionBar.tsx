import { Box, type SxProps, type Theme } from "@mui/material";
import type { ReactNode } from "react";
import { glaze } from "../../clientTheme";

type StickyActionBarProps = {
  children: ReactNode;
  /** Breakpoint from which the bar is hidden (the desktop layout shows its own sidebar). */
  hideFrom?: "md" | "lg";
  sx?: SxProps<Theme>;
};

/** Bar pinned to the bottom of the viewport on tablet and phone, holding the page's main action. */
const StickyActionBar = ({ children, hideFrom = "md", sx }: StickyActionBarProps) => (
  <>
    <Box aria-hidden sx={{ height: 96, display: { xs: "block", [hideFrom]: "none" } }} />
    <Box
      sx={{
        position: "fixed",
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: (t) => t.zIndex.appBar - 1,
        display: { xs: "flex", [hideFrom]: "none" },
        alignItems: "center",
        gap: 2,
        px: { xs: 2, sm: 3 },
        pt: 1.5,
        pb: "calc(12px + env(safe-area-inset-bottom))",
        bgcolor: glaze.card,
        borderTop: `1px solid ${glaze.cobalt}`,
        boxShadow: "0 -8px 24px rgba(20,27,54,.08)",
        ...sx,
      }}
    >
      {children}
    </Box>
  </>
);

export default StickyActionBar;
