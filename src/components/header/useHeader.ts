import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useMediaQuery, useScrollTrigger, useTheme } from "@mui/material";
import useAuth from "@hooks/useAuth";
import { useAppDispatch } from "@hooks/useRedux";
import { logout } from "@store/slice/account.slice";

export const navLinks = [
  { labelKey: "navigation.home", link: "/" },
  { labelKey: "navigation.rooms", link: "/#rooms" },
  { labelKey: "navigation.amenities", link: "/#facilities" },
  { labelKey: "navigation.about", link: "/#about" },
  { labelKey: "navigation.contact", link: "/#contact" },
] as const;

/** All header state and actions: menu drawer, scroll state, current user and account navigation. */
const useHeader = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useAppDispatch();
  const scrolled = useScrollTrigger({ disableHysteresis: true, threshold: 12 });
  const { user } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  const isActive = (link: string) => {
    const [targetPath, targetHash = ""] = link.split("#");
    return location.pathname === targetPath && location.hash === (targetHash ? `#${targetHash}` : "");
  };

  const openMenu = () => setMenuOpen(true);
  const closeMenu = () => setMenuOpen(false);
  const goHome = () => navigate("/");
  const goProfile = () => navigate("/account/profile?tab=info");
  const goChangePassword = () => navigate("/account/profile?tab=security");
  const logOut = () => {
    localStorage.removeItem("accessToken");
    dispatch(logout());
    navigate("/login", { replace: true });
  };

  return {
    isMobile,
    scrolled,
    user,
    menuOpen,
    isActive,
    openMenu,
    closeMenu,
    goHome,
    goProfile,
    goChangePassword,
    logOut,
  };
};

export type HeaderState = ReturnType<typeof useHeader>;
export default useHeader;
