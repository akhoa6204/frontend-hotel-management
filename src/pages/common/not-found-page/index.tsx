import { Box, Button, Container, Stack, Typography } from "@mui/material";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Eyebrow, tileBackground } from "@components/client-ui";
import { glaze, serif } from "../../../clientTheme";

const NotFoundPage = () => {
  const { t } = useTranslation("client");

  return (
    <Box component="main" sx={{ bgcolor: "background.default", minHeight: { xs: 560, md: 640 }, display: "flex", alignItems: "center", py: { xs: 6, md: 10 } }}>
      <Container maxWidth="lg">
        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "320px minmax(0,1fr)" }, alignItems: "center", gap: { xs: 4, md: 9 }, maxWidth: 960, mx: "auto" }}>
          <Box aria-hidden sx={{ width: { xs: 220, md: 1 }, mx: { xs: "auto", md: 0 }, p: "10px", pb: 0, border: `1px solid ${glaze.cobalt}`, borderBottom: "none", borderRadius: "999px 999px 0 0" }}>
            <Box sx={{ position: "relative", aspectRatio: "4 / 5", borderRadius: "999px 999px 0 0", overflow: "hidden", bgcolor: glaze.info, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Box sx={{ position: "absolute", left: 0, right: 0, bottom: 0, height: "38%", ...tileBackground(glaze.cobalt, 0.35) }} />
              <Typography sx={{ position: "relative", fontFamily: serif, fontStyle: "italic", fontWeight: 300, fontSize: { xs: 72, md: 104 }, color: glaze.cobalt, letterSpacing: "-.04em" }}>404</Typography>
            </Box>
          </Box>

          <Box sx={{ maxWidth: 560, textAlign: { xs: "center", md: "left" } }}>
            <Box sx={{ display: "flex", justifyContent: { xs: "center", md: "flex-start" } }}><Eyebrow>{t("notFound.eyebrow")}</Eyebrow></Box>
            <Typography variant="h2" component="h1" sx={{ mt: 1.5 }}>{t("notFound.title")}</Typography>
            <Typography color="text.secondary" sx={{ mt: 2, lineHeight: 1.75 }}>{t("notFound.description")}</Typography>
            <Stack direction={{ xs: "column", sm: "row" }} spacing={1.25} sx={{ mt: 4, justifyContent: { xs: "center", md: "flex-start" } }}>
              <Button component={Link} to="/" variant="contained" size="large">{t("notFound.actions.home")}</Button>
              <Button component={Link} to="/search" variant="outlined" size="large">{t("notFound.actions.rooms")} →</Button>
            </Stack>
          </Box>
        </Box>
      </Container>
    </Box>
  );
};

export default NotFoundPage;
