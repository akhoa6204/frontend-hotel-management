import { Box, type SxProps, type Theme } from "@mui/material";
import type { ReactNode } from "react";
import { glaze } from "../../clientTheme";

export type PillTone = "info" | "success" | "error" | "neutral" | "solid";

const tones: Record<PillTone, { bg: string; fg: string; bd: string }> = {
  info: { bg: glaze.info, fg: glaze.cobalt, bd: glaze.lineCool },
  success: { bg: glaze.successBg, fg: glaze.success, bd: "#C9DFD1" },
  error: { bg: glaze.errorBg, fg: glaze.error, bd: "#EDCFCA" },
  neutral: { bg: glaze.neutralBg, fg: glaze.muted, bd: glaze.lineSoft },
  solid: { bg: glaze.cobalt, fg: glaze.bg, bd: glaze.cobalt },
};

const StatusPill = ({ tone = "info", children, sx }: { tone?: PillTone; children: ReactNode; sx?: SxProps<Theme> }) => {
  const c = tones[tone];
  return (
    <Box
      component="span"
      sx={{
        display: "inline-flex",
        alignItems: "center",
        gap: 0.75,
        px: 1.25,
        py: 0.4,
        borderRadius: 999,
        fontSize: 12.5,
        fontWeight: 600,
        lineHeight: 1.5,
        whiteSpace: "nowrap",
        bgcolor: c.bg,
        color: c.fg,
        border: `1px solid ${c.bd}`,
        ...sx,
      }}
    >
      {children}
    </Box>
  );
};

export default StatusPill;
