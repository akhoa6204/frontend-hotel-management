import { Avatar, Box, ButtonBase, Typography } from "@mui/material";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import HistoryIcon from "@mui/icons-material/History";
import ReviewsIcon from "@mui/icons-material/RateReviewOutlined";
import LogoutIcon from "@mui/icons-material/Logout";
import { Link as RouterLink } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { glaze, serif } from "../../../clientTheme";
import { accountLinks } from "../useAccountSidebar";

const icons = [PersonOutlineIcon, HistoryIcon, ReviewsIcon];

type SidebarCardProps = { fullName: string; activePath: string; onLogout: () => void };

/** Desktop account sidebar: name under an arch, then the section list. */
const SidebarCard = ({ fullName, activePath, onLogout }: SidebarCardProps) => {
  const { t } = useTranslation("client");
  const itemSx = {
    width: "100%",
    justifyContent: "flex-start",
    gap: 1.5,
    minHeight: 48,
    px: 2,
    borderRadius: "14px",
    fontSize: 14.5,
    fontWeight: 500,
  } as const;

  return (
    <Box sx={{ position: "sticky", top: 100, border: `1px solid ${glaze.line}`, borderRadius: "22px", bgcolor: glaze.card, p: 2 }}>
      <Box sx={{ textAlign: "center", pt: 1, pb: 2.5, mb: 1.5, borderBottom: `1px dashed ${glaze.dashed}` }}>
        <Box sx={{ mx: "auto", width: 64, height: 76, borderRadius: "999px 999px 0 0", border: `1px solid ${glaze.cobalt}`, p: "4px", pb: 0, borderBottom: "none" }}>
          <Avatar variant="square" sx={{ width: "100%", height: "100%", borderRadius: "999px 999px 0 0", bgcolor: glaze.cobalt, color: glaze.bg, fontFamily: serif, fontSize: 26 }}>
            {fullName[0]?.toUpperCase() ?? "U"}
          </Avatar>
        </Box>
        <Typography sx={{ mt: 1.5, fontFamily: serif, fontSize: 20 }} noWrap>{fullName}</Typography>
        <Typography variant="overline" sx={{ color: glaze.muted }}>{t("accountNavigation.title")}</Typography>
      </Box>
      <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0 }}>
        {accountLinks.map((l, i) => {
          const active = activePath === l.to;
          const Icon = icons[i];
          return (
            <li key={l.to}>
              <ButtonBase
                component={RouterLink}
                to={l.to}
                aria-current={active ? "page" : undefined}
                sx={{ ...itemSx, color: active ? glaze.bg : glaze.ink, bgcolor: active ? glaze.cobalt : "transparent", "&:hover": { bgcolor: active ? glaze.cobalt : glaze.info } }}
              >
                <Icon fontSize="small" />
                {t(l.labelKey)}
              </ButtonBase>
            </li>
          );
        })}
      </Box>
      <ButtonBase onClick={onLogout} sx={{ ...itemSx, mt: 1.5, color: glaze.error, borderTop: `1px solid ${glaze.lineSoft}`, borderRadius: 0, "&:hover": { bgcolor: glaze.errorBg } }}>
        <LogoutIcon fontSize="small" />
        {t("accountNavigation.logout")}
      </ButtonBase>
    </Box>
  );
};

export default SidebarCard;
