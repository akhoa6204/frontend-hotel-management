import AccessTimeOutlinedIcon from "@mui/icons-material/AccessTimeOutlined";
import FitnessCenterOutlinedIcon from "@mui/icons-material/FitnessCenterOutlined";
import FreeBreakfastOutlinedIcon from "@mui/icons-material/FreeBreakfastOutlined";
import LocalParkingOutlinedIcon from "@mui/icons-material/LocalParkingOutlined";
import PoolOutlinedIcon from "@mui/icons-material/PoolOutlined";
import WifiOutlinedIcon from "@mui/icons-material/WifiOutlined";
import WorkOutlineOutlinedIcon from "@mui/icons-material/WorkOutlineOutlined";
import RoomServiceOutlinedIcon from "@mui/icons-material/RoomServiceOutlined";
import { Box, Container, Typography } from "@mui/material";
import { motion, useReducedMotion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Eyebrow } from "@components/client-ui";
import { glaze } from "../../../../../clientTheme";
import { fadeUp, revealViewport, stagger } from "../../motion";

const MotionBox = motion(Box);

const amenities = [
  ["breakfast", FreeBreakfastOutlinedIcon], ["pool", PoolOutlinedIcon],
  ["wifi", WifiOutlinedIcon], ["parking", LocalParkingOutlinedIcon],
  ["fitness", FitnessCenterOutlinedIcon], ["workspace", WorkOutlineOutlinedIcon],
  ["reception", AccessTimeOutlinedIcon], ["roomService", RoomServiceOutlinedIcon],
] as const;

/** Amenities as a grid of glazed tiles. */
const ServicesSection = () => {
  const { t } = useTranslation("client");
  const reducedMotion = useReducedMotion();
  return (
    <Box component="section" id="facilities" sx={{ py: { xs: 9, md: 12 }, scrollMarginTop: 90, bgcolor: glaze.card, borderBottom: `1px solid ${glaze.line}` }}>
      <Container maxWidth="lg">
        <MotionBox variants={fadeUp(reducedMotion)} initial="hidden" whileInView="visible" viewport={revealViewport} sx={{ textAlign: "center", mb: { xs: 5, md: 6 } }}>
          <Box sx={{ display: "flex", justifyContent: "center" }}><Eyebrow>{t("home.amenities.eyebrow")}</Eyebrow></Box>
          <Typography variant="h3" component="h2" sx={{ mt: 1.5, fontWeight: 300, maxWidth: 560, mx: "auto" }}>{t("home.amenities.title")}</Typography>
        </MotionBox>
        <MotionBox variants={stagger(reducedMotion, 0.05, 0.06)} initial="hidden" whileInView="visible" viewport={revealViewport}>
        <Box
          component="ul"
          sx={{ m: 0, p: 0, listStyle: "none", display: "grid", gridTemplateColumns: { xs: "repeat(2, minmax(0,1fr))", sm: "repeat(4, minmax(0,1fr))" }, border: `1px solid ${glaze.cobalt}`, borderRadius: "22px", overflow: "hidden" }}
        >
          {amenities.map(([key, Icon], i) => (
            <Box
              component="li"
              key={key}
              sx={{
                p: { xs: 2.5, md: 3.5 },
                display: "flex",
                flexDirection: "column",
                gap: 1.5,
                bgcolor: glaze.bg,
                borderRight: `1px solid ${glaze.line}`,
                borderBottom: `1px solid ${glaze.line}`,
                ...(i % 2 === 1 && { borderRight: { xs: "none", sm: `1px solid ${glaze.line}` } }),
                ...(i % 4 === 3 && { borderRight: "none" }),
                ...(i >= 6 && { borderBottom: "none" }),
                ...(i >= 4 && i < 6 && { borderBottom: { xs: `1px solid ${glaze.line}`, sm: "none" } }),
              }}
            >
              <MotionBox variants={fadeUp(reducedMotion, 14)} sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
              <Box sx={{ width: 44, height: 52, borderRadius: "999px 999px 0 0", bgcolor: glaze.info, color: glaze.cobalt, display: "flex", alignItems: "flex-end", justifyContent: "center", pb: 1 }}>
                <Icon fontSize="small" />
              </Box>
              <Typography sx={{ fontWeight: 600, fontSize: { xs: 14, md: 15 } }}>{t(`home.amenities.items.${key}`)}</Typography>
              </MotionBox>
            </Box>
          ))}
        </Box>
        </MotionBox>
      </Container>
    </Box>
  );
};
export default ServicesSection;
