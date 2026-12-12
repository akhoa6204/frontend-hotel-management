import { Box, ButtonBase, Typography } from "@mui/material";
import BrandMark from "../../brand-mark";
import { glaze, serif } from "../../../clientTheme";

/** Brand lockup: the arched-window mark beside the hotel name. */
const Logo = ({ onClick }: { onClick: () => void }) => (
  <ButtonBase onClick={onClick} aria-label="Diamond Sea" sx={{ gap: 1.25, minHeight: 44, borderRadius: 2 }}>
    <BrandMark size={34} color={glaze.cobalt} />
    <Typography component="span" sx={{ fontFamily: serif, fontSize: 24, fontWeight: 400, color: glaze.ink, letterSpacing: "-0.01em" }}>
      Diamond <Box component="em" sx={{ color: glaze.cobalt }}>Sea</Box>
    </Typography>
  </ButtonBase>
);

export default Logo;
