import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import { Box, Link as MuiLink, Typography } from "@mui/material";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Eyebrow, tileBackground } from "@components/client-ui";
import { glaze } from "../../clientTheme";

const CUSTOMER_HEADER_HEIGHT = 76;

interface Props {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
}

/** Sign-in, sign-up and password pages: an arch-topped card standing on a tiled floor. */
const AuthLayout = ({ eyebrow, title, description, children }: Props) => {
  const { t } = useTranslation("client");

  return (
    <Box
      component="main"
      sx={{
        position: "relative",
        minHeight: `calc(100dvh - ${CUSTOMER_HEADER_HEIGHT}px)`,
        bgcolor: "background.default",
        display: "flex",
        justifyContent: "center",
        alignItems: "flex-start",
        px: 2,
        py: { xs: 4, sm: 6, md: 8 },
        overflow: "hidden",
      }}
    >
      <Box aria-hidden sx={{ position: "absolute", left: 0, right: 0, bottom: 0, height: "46%", ...tileBackground(glaze.cobalt, 0.2) }} />

      <Box sx={{ position: "relative", width: 1, maxWidth: 480 }}>
        <MuiLink component={Link} to="/" underline="none" sx={{ display: "inline-flex", alignItems: "center", gap: 0.75, minHeight: 44, color: glaze.cobalt, fontSize: 14, fontWeight: 600, mb: 1.5 }}>
          <ArrowBackRoundedIcon sx={{ fontSize: 18 }} />
          {t("auth.backToHome")}
        </MuiLink>

        <Box
          sx={{
            p: "8px",
            border: `1px solid ${glaze.cobalt}`,
            borderRadius: { xs: "180px 180px 26px 26px", sm: "240px 240px 30px 30px" },
            bgcolor: glaze.bg,
          }}
        >
          <Box
            sx={{
              bgcolor: glaze.card,
              border: `1px solid ${glaze.lineCool}`,
              borderRadius: { xs: "172px 172px 20px 20px", sm: "232px 232px 24px 24px" },
              px: { xs: 2.5, sm: 5 },
              pt: { xs: 7, sm: 9 },
              pb: { xs: 3.5, sm: 5 },
            }}
          >
            <Box sx={{ textAlign: "center", mb: 4 }}>
              <Box aria-hidden sx={{ mx: "auto", mb: 2.5, width: 30, height: 40, borderRadius: "999px 999px 0 0", border: `1.5px solid ${glaze.cobalt}`, p: "4px", pb: 0, borderBottom: "none" }}>
                <Box sx={{ width: 1, height: 1, borderRadius: "999px 999px 0 0", bgcolor: glaze.cobalt }} />
              </Box>
              <Box sx={{ display: "flex", justifyContent: "center" }}><Eyebrow>{eyebrow}</Eyebrow></Box>
              <Typography variant="h3" component="h1" sx={{ mt: 1.25 }}>{title}</Typography>
              <Typography color="text.secondary" sx={{ mt: 1.25, lineHeight: 1.7, fontSize: 15 }}>{description}</Typography>
            </Box>
            {children}
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default AuthLayout;
