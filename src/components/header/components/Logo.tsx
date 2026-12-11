import { Box, ButtonBase, Typography } from "@mui/material";
import { glaze, serif } from "../../../clientTheme";

/** Brand mark: a small arch window beside the hotel name. */
const Logo = ({ onClick }: { onClick: () => void }) => (
  <ButtonBase onClick={onClick} aria-label="Diamond Sea" sx={{ gap: 1.25, minHeight: 44, borderRadius: 2 }}>
    <Box
      aria-hidden
      sx={{
        width: 22,
        height: 30,
        borderRadius: "999px 999px 0 0",
        border: `1.5px solid ${glaze.cobalt}`,
        p: "3px",
        pb: 0,
        borderBottom: "none",
      }}
    >
      <Box sx={{ width: "100%", height: "100%", borderRadius: "999px 999px 0 0", bgcolor: glaze.cobalt }} />
    </Box>
    <Typography component="span" sx={{ fontFamily: serif, fontSize: 24, fontWeight: 400, color: glaze.ink, letterSpacing: "-0.01em" }}>
      Diamond <Box component="em" sx={{ color: glaze.cobalt }}>Sea</Box>
    </Typography>
  </ButtonBase>
);

export default Logo;
