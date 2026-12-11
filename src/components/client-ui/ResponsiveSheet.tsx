import { Box, Dialog, Drawer, useMediaQuery, useTheme, type DialogProps } from "@mui/material";
import type { ReactNode } from "react";
import { glaze } from "../../clientTheme";

type ResponsiveSheetProps = {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  maxWidth?: DialogProps["maxWidth"];
  "aria-labelledby"?: string;
};

/** Centered dialog on desktop, bottom sheet with a grab handle on tablet and phone. */
const ResponsiveSheet = ({ open, onClose, children, maxWidth = "sm", ...aria }: ResponsiveSheetProps) => {
  const theme = useTheme();
  const isDesktop = useMediaQuery(theme.breakpoints.up("md"));

  if (isDesktop) {
    return (
      <Dialog open={open} onClose={onClose} fullWidth maxWidth={maxWidth} {...aria}>
        {children}
      </Dialog>
    );
  }

  return (
    <Drawer
      anchor="bottom"
      open={open}
      onClose={onClose}
      slotProps={{
        paper: {
          ...aria,
          sx: {
            borderRadius: "28px 28px 0 0",
            borderTop: `1px solid ${glaze.cobalt}`,
            bgcolor: glaze.card,
            maxHeight: "92vh",
            pb: "env(safe-area-inset-bottom)",
          },
        },
      }}
    >
      <Box aria-hidden sx={{ width: 44, height: 4, borderRadius: 2, bgcolor: glaze.line, mx: "auto", mt: 1.25, mb: 0.5 }} />
      {children}
    </Drawer>
  );
};

export default ResponsiveSheet;
