import { Box, Button, Typography } from "@mui/material";
import { motion, useReducedMotion } from "framer-motion";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { glaze } from "../../../../../clientTheme";
import { fadeUp, revealViewport } from "../../motion";

const MotionBox = motion(Box);

const BookingCta = () => {
  const { t } = useTranslation("client");
  const reducedMotion = useReducedMotion();
  return (
    <Box component="section" sx={{ py: { xs: 9, md: 12 }, textAlign: "center" }}>
      <MotionBox variants={fadeUp(reducedMotion, 24)} initial="hidden" whileInView="visible" viewport={revealViewport}>
        <Box component="svg" aria-hidden width={56} height={56} viewBox="0 0 64 64" fill="none" stroke={glaze.cobalt} strokeWidth={1.3} sx={{ display: "block", mx: "auto" }}>
          <path d="M32 6c9 9 9 17 0 26c-9-9-9-17 0-26zM32 58c9-9 9-17 0-26c-9 9-9 17 0 26zM6 32c9-9 17-9 26 0c-9 9-17 9-26 0zM58 32c-9-9-17-9-26 0c9 9 17 9 26 0z" />
          <circle cx="32" cy="32" r="3" fill={glaze.cobalt} />
        </Box>
        <Typography variant="h2" component="h2" sx={{ mt: 2, maxWidth: 620, mx: "auto" }}>
          {t("home.cta.titleLead")} <Box component="em" sx={{ color: glaze.cobalt }}>{t("home.cta.titleEmphasis")}</Box>
        </Typography>
        <Typography sx={{ mt: 2, maxWidth: 520, mx: "auto", color: "text.secondary", lineHeight: 1.8 }}>{t("home.cta.description")}</Typography>
        <Button component={Link} to="/search" variant="contained" size="large" sx={{ mt: 4, borderRadius: 999, px: 4.5, minHeight: 60 }}>
          {t("home.cta.bookStay")}
        </Button>
      </MotionBox>
    </Box>
  );
};

export default BookingCta;
