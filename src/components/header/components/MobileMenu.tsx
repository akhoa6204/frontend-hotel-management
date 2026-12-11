import { Box, Button, Drawer, IconButton, Stack } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { TileBand } from "@components/client-ui";
import { glaze } from "../../../clientTheme";
import { useHeaderContext } from "../HeaderContext";
import LanguageSwitcher from "./LanguageSwitcher";
import Logo from "./Logo";
import NavLinks from "./NavLinks";

/** Full-height menu for tablet and phone. */
const MobileMenu = () => {
  const { t } = useTranslation("client");
  const { menuOpen, closeMenu, user, goHome, goProfile, goChangePassword, logOut } = useHeaderContext();
  const run = (action: () => void) => () => {
    closeMenu();
    action();
  };

  return (
    <Drawer
      anchor="right"
      open={menuOpen}
      onClose={closeMenu}
      slotProps={{ paper: { sx: { width: { xs: "100vw", sm: 420 }, bgcolor: glaze.bg, backgroundImage: "none" } } }}
    >
      <TileBand height={12} />
      <Box sx={{ minHeight: "calc(100dvh - 12px)", display: "flex", flexDirection: "column", px: 3, py: 2 }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between" mb={3}>
          <Logo onClick={run(goHome)} />
          <IconButton onClick={closeMenu} aria-label={t("header.mobile.closeMenu")} sx={{ border: `1px solid ${glaze.line}` }}>
            <CloseIcon />
          </IconButton>
        </Stack>

        <NavLinks mobile />

        <Box mt="auto" pt={4} pb={1}>
          <Box sx={{ mb: 2 }}>
            <LanguageSwitcher />
          </Box>
          <Stack spacing={1.25}>
            {user ? (
              <>
                <Button fullWidth variant="outlined" onClick={run(goProfile)}>{t("header.account.profile")}</Button>
                <Button fullWidth variant="outlined" onClick={run(goChangePassword)}>{t("header.account.changePassword")}</Button>
                <Button fullWidth variant="text" color="error" onClick={run(logOut)}>{t("header.account.logout")}</Button>
              </>
            ) : (
              <Button component={Link} to="/login" fullWidth variant="outlined" onClick={closeMenu}>
                {t("header.actions.signIn")}
              </Button>
            )}
            <Button component={Link} to="/search" fullWidth variant="contained" size="large" onClick={closeMenu}>
              {t("header.actions.bookNow")}
            </Button>
          </Stack>
        </Box>
      </Box>
    </Drawer>
  );
};

export default MobileMenu;
