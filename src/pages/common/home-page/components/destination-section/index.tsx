import { Box, Button, Typography } from "@mui/material";
import { motion, useReducedMotion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { glaze, serif } from "../../../../../clientTheme";
import { fadeUp, revealViewport } from "../../motion";

const MotionBox = motion(Box);

const directions = "https://www.google.com/maps/search/?api=1&query=Diamond+Sea+Hotel+Da+Nang";
const highlights = ["beach", "dragonBridge", "hoiAn"] as const;

/** Distances to nearby places, as a three-column strip under the story. */
const DestinationSection = () => {
  const { t } = useTranslation("client");
  const reducedMotion = useReducedMotion();
  return (
    <Box component="section" id="location" sx={{ pt: { xs: 6, md: 8 }, pb: { xs: 9, md: 12 } }}>
    <MotionBox variants={fadeUp(reducedMotion, 24)} initial="hidden" whileInView="visible" viewport={revealViewport}>
      <Box sx={{ display: "flex", flexDirection: { xs: "column", sm: "row" }, justifyContent: "space-between", alignItems: { sm: "flex-end" }, gap: 2, mb: 3 }}>
        <Box>
          <Typography variant="h4" component="h2" sx={{ fontWeight: 300 }}>
            {t("home.destination.titleLead")} <Box component="em" sx={{ color: glaze.cobalt }}>{t("home.destination.titleEmphasis")}</Box>
          </Typography>
          <Typography sx={{ mt: 1, color: "text.secondary", maxWidth: 520 }}>{t("home.destination.description")}</Typography>
        </Box>
        <Button component="a" href={directions} target="_blank" rel="noopener noreferrer" variant="outlined" sx={{ flex: "none", alignSelf: { xs: "flex-start", sm: "auto" } }}>
          {t("home.destination.directions")} ↗
        </Button>
      </Box>
      <Box component="ul" sx={{ m: 0, p: 0, listStyle: "none", display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(3, minmax(0,1fr))" }, borderTop: `1px solid ${glaze.cobalt}`, borderBottom: `1px solid ${glaze.cobalt}` }}>
        {highlights.map((key, i) => {
          const [place, distance] = t(`home.destination.highlights.${key}`).split(" — ");
          return (
            <Box component="li" key={key} sx={{ py: 2.75, px: { sm: 2 }, pl: { sm: i === 0 ? 0 : 2 }, borderLeft: { sm: i ? `1px solid ${glaze.line}` : "none" }, borderTop: { xs: i ? `1px solid ${glaze.line}` : "none", sm: "none" } }}>
              <Box component="span" sx={{ display: "block", fontFamily: serif, fontStyle: "italic", fontSize: 28, color: glaze.cobalt }}>{distance ?? place}</Box>
              <Box component="span" sx={{ fontSize: 14, color: "text.secondary" }}>{distance ? place : ""}</Box>
            </Box>
          );
        })}
      </Box>
    </MotionBox>
    </Box>
  );
};
export default DestinationSection;
