import { Box, Container, Divider, Grid, IconButton, Link as MuiLink, Stack, Typography } from "@mui/material";
import FacebookRoundedIcon from "@mui/icons-material/FacebookRounded";
import InstagramIcon from "@mui/icons-material/Instagram";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { TileBand } from "@components/client-ui";
import BrandMark from "../brand-mark";
import { glaze, serif } from "../../clientTheme";

const soft = "rgba(244,241,232,.72)";
const linkSx = { color: soft, textDecoration: "none", minHeight: 32, display: "inline-flex", alignItems: "center", "&:hover": { color: glaze.bg } } as const;
const headSx = { mb: 2, color: glaze.bg, fontSize: 12, fontWeight: 600, letterSpacing: ".18em", textTransform: "uppercase" } as const;

const Footer = () => {
  const { t } = useTranslation("client");

  return (
    <Box component="footer" id="contact" sx={{ bgcolor: glaze.ink, color: glaze.bg, scrollMarginTop: 90 }}>
      <TileBand height={18} />
      <Container maxWidth="lg" sx={{ pt: { xs: 6, md: 8 } }}>
        <Grid container spacing={{ xs: 5, md: 8 }}>
          <Grid size={{ xs: 12, md: 4 }}>
            <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
              <BrandMark size={42} color="#AFC0F0" />
              <Typography sx={{ fontFamily: serif, fontSize: 32, fontWeight: 300 }}>
                Diamond <Box component="em" sx={{ color: "#AFC0F0" }}>Sea</Box>
              </Typography>
            </Stack>
            <Typography sx={{ mt: 2, maxWidth: 330, lineHeight: 1.8, color: soft }}>{t("footer.description")}</Typography>
            <Stack direction="row" spacing={1} sx={{ mt: 3 }}>
              <IconButton aria-label="Facebook" sx={{ color: glaze.bg, border: "1px solid rgba(244,241,232,.28)" }}><FacebookRoundedIcon /></IconButton>
              <IconButton aria-label="Instagram" sx={{ color: glaze.bg, border: "1px solid rgba(244,241,232,.28)" }}><InstagramIcon /></IconButton>
            </Stack>
          </Grid>
          <Grid size={{ xs: 6, sm: 4, md: 2 }}>
            <Typography sx={headSx}>{t("footer.explore.title")}</Typography>
            <Stack spacing={0.5}>
              <MuiLink href="/#rooms" sx={linkSx}>{t("footer.explore.rooms")}</MuiLink>
              <MuiLink href="/#facilities" sx={linkSx}>{t("footer.explore.amenities")}</MuiLink>
              <MuiLink href="/#about" sx={linkSx}>{t("footer.explore.about")}</MuiLink>
              <MuiLink href="/#contact" sx={linkSx}>{t("footer.explore.contact")}</MuiLink>
            </Stack>
          </Grid>
          <Grid size={{ xs: 6, sm: 4, md: 2 }}>
            <Typography sx={headSx}>{t("footer.guestServices.title")}</Typography>
            <Stack spacing={0.5}>
              <MuiLink component={Link} to="/search" sx={linkSx}>{t("footer.guestServices.findRooms")}</MuiLink>
              <MuiLink component={Link} to="/account/bookings" sx={linkSx}>{t("footer.guestServices.myBookings")}</MuiLink>
              <MuiLink href="/#contact" sx={linkSx}>{t("footer.guestServices.help")}</MuiLink>
              <MuiLink href="/#contact" sx={linkSx}>{t("footer.guestServices.faq")}</MuiLink>
            </Stack>
          </Grid>
          <Grid size={{ xs: 12, sm: 4, md: 4 }}>
            <Typography sx={headSx}>{t("footer.contact.title")}</Typography>
            <Stack spacing={0.75} sx={{ color: soft }}>
              <Typography>{t("footer.contact.address")}</Typography>
              <MuiLink href="tel:+842363888999" sx={linkSx}>+84 236 3888 999</MuiLink>
              <MuiLink href="mailto:contact@diamondsea.com" sx={linkSx}>contact@diamondsea.com</MuiLink>
              <Typography>{t("footer.contact.reception")}</Typography>
            </Stack>
          </Grid>
        </Grid>
        <Divider sx={{ my: 5, borderColor: "rgba(244,241,232,.16)" }} />
        <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" spacing={2} sx={{ pb: 4, color: "rgba(244,241,232,.55)" }}>
          <Typography variant="body2">© {new Date().getFullYear()} Diamond Sea Da Nang.</Typography>
          <Stack direction="row" spacing={3}>
            <Typography variant="body2">{t("footer.legal.terms")}</Typography>
            <Typography variant="body2">{t("footer.legal.privacy")}</Typography>
          </Stack>
        </Stack>
      </Container>
    </Box>
  );
};
export default Footer;
