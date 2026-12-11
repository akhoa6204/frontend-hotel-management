import { Box, Typography, type SxProps, type Theme } from "@mui/material";
import type { ReactNode } from "react";
import { glaze } from "../../clientTheme";
import ArchFrame from "./ArchFrame";

type StateNoticeProps = {
  title: ReactNode;
  description?: ReactNode;
  image?: string;
  action?: ReactNode;
  tone?: "neutral" | "error";
  sx?: SxProps<Theme>;
};

/** Empty, not-found and error states: an arch window above a short message. */
const StateNotice = ({ title, description, image, action, tone = "neutral", sx }: StateNoticeProps) => (
  <Box
    role={tone === "error" ? "alert" : undefined}
    sx={{
      textAlign: "center",
      py: { xs: 5, md: 7 },
      px: 3,
      border: `1px dashed ${tone === "error" ? glaze.error : glaze.dashed}`,
      borderRadius: "22px",
      bgcolor: tone === "error" ? glaze.errorBg : glaze.card,
      ...sx,
    }}
  >
    <ArchFrame src={image} ratio="4 / 5" sx={{ width: 120, mx: "auto", mb: 3 }} />
    <Typography variant="h5" component="p">{title}</Typography>
    {description && <Typography sx={{ mt: 1, color: "text.secondary", maxWidth: 440, mx: "auto" }}>{description}</Typography>}
    {action && <Box sx={{ mt: 3, display: "flex", justifyContent: "center", gap: 1.5, flexWrap: "wrap" }}>{action}</Box>}
  </Box>
);

export default StateNotice;
