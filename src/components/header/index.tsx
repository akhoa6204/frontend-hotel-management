import { AppBar, Button, Container, IconButton, Slide, Stack, useScrollTrigger } from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { glaze } from "../../clientTheme";
import { HeaderContext } from "./HeaderContext";
import useHeader from "./useHeader";
import LanguageSwitcher from "./components/LanguageSwitcher";
import Logo from "./components/Logo";
import MobileMenu from "./components/MobileMenu";
import NavLinks from "./components/NavLinks";
import UserMenu from "./components/UserMenu";

function HideOnScroll({ children }: { children: React.ReactElement }) {
  const trigger = useScrollTrigger();
  return (
    <Slide appear={false} direction="down" in={!trigger}>
      {children}
    </Slide>
  );
}

const Header = () => {
  const { t } = useTranslation("client");
  const header = useHeader();
  const { isMobile, scrolled, user, menuOpen, openMenu, goHome } = header;

  return (
    <HeaderContext.Provider value={header}>
      <HideOnScroll>
        <AppBar
          position="sticky"
          elevation={0}
          color="inherit"
          sx={{
            bgcolor: scrolled ? "rgba(251,250,246,.97)" : glaze.bg,
            borderBottom: `1px solid ${scrolled ? glaze.cobalt : glaze.line}`,
            backdropFilter: "blur(10px)",
            transition: "background-color .25s, border-color .25s",
          }}
        >
          <Container maxWidth="lg">
            <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ minHeight: { xs: 64, md: 76 } }}>
              <Logo onClick={goHome} />

              {!isMobile && (
                <>
                  <NavLinks />
                  <Stack direction="row" spacing={1.25} alignItems="center">
                    <LanguageSwitcher />
                    {user ? (
                      <UserMenu />
                    ) : (
                      <Button component={Link} to="/login" variant="text">
                        {t("header.actions.signIn")}
                      </Button>
                    )}
                    <Button component={Link} to="/search" variant="contained">
                      {t("header.actions.bookNow")}
                    </Button>
                  </Stack>
                </>
              )}

              {isMobile && (
                <IconButton
                  onClick={openMenu}
                  aria-label={t("header.mobile.openMenu")}
                  aria-haspopup="dialog"
                  aria-expanded={menuOpen}
                  sx={{ border: `1px solid ${glaze.line}`, color: glaze.ink }}
                >
                  <MenuIcon />
                </IconButton>
              )}
            </Stack>
          </Container>
          <MobileMenu />
        </AppBar>
      </HideOnScroll>
    </HeaderContext.Provider>
  );
};

export default Header;
