import { BgHome } from "@assets/images";
import { ArchFrame, Eyebrow, tileBackground } from "@components/client-ui";
import { Box, Button, Typography } from "@mui/material";
import { motion, useReducedMotion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { glaze } from "../../../../../clientTheme";
import { fadeScale, fadeUp, revealViewport } from "../../motion";

const MotionBox = motion(Box);

const PropertyIntro = () => {
  const { t } = useTranslation("client");
  const reducedMotion = useReducedMotion();
  return (
    <Box
      component="section"
      id="about"
      sx={{ pt: { xs: 8, md: 10 }, scrollMarginTop: 90, borderTop: `1px solid ${glaze.line}`, display: "grid", gridTemplateColumns: { xs: "1fr", md: "380px minmax(0,1fr)" }, gap: { xs: 5, md: 7 }, alignItems: "end" }}
    >
      <MotionBox variants={fadeScale(reducedMotion)} initial="hidden" whileInView="visible" viewport={revealViewport} sx={{ position: "relative", maxWidth: { xs: 340, md: "none" }, mx: { xs: "auto", md: 0 }, width: "100%" }}>
        <Box aria-hidden sx={{ position: "absolute", left: -16, bottom: -16, width: 180, height: 180, ...tileBackground(glaze.cobalt, 0.3) }} />
        <ArchFrame src={BgHome} alt={t("home.intro.imageAlt")} ratio="3 / 4" sx={{ p: "10px", bgcolor: glaze.bg }} />
      </MotionBox>
      <MotionBox variants={fadeUp(reducedMotion, 28, 0.06)} initial="hidden" whileInView="visible" viewport={revealViewport} sx={{ pb: 1 }}>
        <Eyebrow>{t("home.intro.eyebrow")}</Eyebrow>
        <Typography variant="h3" component="h2" sx={{ mt: 2, fontWeight: 300, fontSize: { xs: 32, md: 42 } }}>
          {t("home.intro.titleLead")} <Box component="em" sx={{ color: glaze.cobalt }}>{t("home.intro.titleEmphasis")}</Box>
        </Typography>
        <Typography sx={{ mt: 2.5, color: "text.secondary", lineHeight: 1.8 }}>{t("home.intro.firstParagraph")}</Typography>
        <Typography sx={{ mt: 1.5, color: "text.secondary", lineHeight: 1.8 }}>{t("home.intro.secondParagraph")}</Typography>
        <Button component="a" href="#facilities" variant="text" sx={{ mt: 2, px: 0, borderRadius: 0, borderBottom: `1px solid ${glaze.cobalt}` }}>
          {t("home.intro.exploreAmenities")} →
        </Button>
      </MotionBox>
    </Box>
  );
};
export default PropertyIntro;
