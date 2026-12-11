import { BgRoom, ImageHotel } from "@assets/images";
import { SearchBar } from "@components";
import { ArchFrame, Eyebrow, tileBackground } from "@components/client-ui";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import { Box, Button, Container, Stack, Typography } from "@mui/material";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { glaze } from "../../../../../clientTheme";
import { editorialEase } from "../../motion";
import { useHomeContext } from "../../HomeContext";

const MotionBox = motion(Box);

const HeroSection = () => {
  const { t } = useTranslation("client");
  const { form, onChange, onSubmit } = useHomeContext();
  const reducedMotion = useReducedMotion();
  const enter = (y: number, delay: number) => ({
    initial: { opacity: reducedMotion ? 1 : 0, y: reducedMotion ? 0 : y },
    animate: { opacity: 1, y: 0 },
    transition: { duration: reducedMotion ? 0 : 0.65, delay: reducedMotion ? 0 : delay, ease: editorialEase },
  });

  return (
    <Box component="section" sx={{ position: "relative", pt: { xs: 5, md: 8 } }}>
      <Container maxWidth="lg">
        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "minmax(0,1.05fr) minmax(0,.95fr)" }, gap: { xs: 5, md: 6 }, alignItems: "center" }}>
          <MotionBox {...enter(20, 0.08)} sx={{ textAlign: { xs: "center", md: "left" } }}>
            <Box sx={{ display: "flex", justifyContent: { xs: "center", md: "flex-start" } }}>
              <Eyebrow>{t("home.hero.location")}</Eyebrow>
            </Box>
            <Typography variant="h1" sx={{ mt: 2.5, maxWidth: 640, mx: { xs: "auto", md: 0 } }}>
              {t("home.hero.titleLead")}{" "}
              <Box component="em" sx={{ fontWeight: 400, color: glaze.cobalt }}>{t("home.hero.titleEmphasis")}</Box>
            </Typography>
            <Typography sx={{ mt: 3, maxWidth: 480, mx: { xs: "auto", md: 0 }, fontSize: { xs: 16, md: 18 }, lineHeight: 1.7, color: "text.secondary" }}>
              {t("home.hero.description")}
            </Typography>
            <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} sx={{ mt: 4, justifyContent: { xs: "center", md: "flex-start" } }}>
              <Button component={Link} to="/search" variant="contained" size="large" endIcon={<ArrowForwardRoundedIcon />}>
                {t("home.hero.bookStay")}
              </Button>
              <Button component="a" href="#rooms" variant="outlined" size="large">
                {t("home.hero.exploreRooms")}
              </Button>
            </Stack>
          </MotionBox>

          <MotionBox {...enter(28, 0.18)} sx={{ position: "relative", width: "100%", maxWidth: { xs: 420, md: 460 }, mx: "auto" }}>
            <ArchFrame src={ImageHotel} alt={t("home.destination.imageAlt")} ratio="5 / 6" sx={{ p: "12px", bgcolor: glaze.bg }} />
            <Box
              aria-hidden
              sx={{
                position: "absolute",
                right: { xs: -12, md: -48 },
                top: 48,
                width: { xs: 104, md: 150 },
                height: { xs: 104, md: 150 },
                borderRadius: "50%",
                border: `1px solid ${glaze.cobalt}`,
                bgcolor: glaze.bg,
                p: { xs: "10px", md: "14px" },
              }}
            >
              <Box component="img" src={BgRoom} alt="" sx={{ width: "100%", height: "100%", borderRadius: "50%", objectFit: "cover", display: "block" }} />
            </Box>
          </MotionBox>
        </Box>
      </Container>

      <Box sx={{ position: "relative", mt: { xs: -6, md: -9 }, pb: { xs: 2, md: 4 } }}>
        <Box aria-hidden sx={{ position: "absolute", left: 0, right: 0, top: 0, bottom: "30%", ...tileBackground(glaze.cobalt, 0.22) }} />
        <MotionBox {...enter(20, 0.32)}>
          <Container maxWidth="lg" sx={{ position: "relative", pt: { xs: 8, md: 12 } }}>
            <SearchBar form={form} onChange={onChange} onSubmit={onSubmit} />
          </Container>
        </MotionBox>
      </Box>
    </Box>
  );
};

export default HeroSection;
