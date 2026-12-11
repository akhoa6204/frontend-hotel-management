import { Box } from "@mui/material";
import { useTranslation } from "react-i18next";
import { SegmentedControl } from "@components/client-ui";
import useAccountSidebar, { accountLinks } from "./useAccountSidebar";
import SidebarCard from "./components/SidebarCard";

/** Sidebar on desktop; segmented sub-navigation on tablet and phone. */
const AccountSidebar = () => {
  const { t } = useTranslation("client");
  const { user, activePath, goTo, logOut } = useAccountSidebar();
  const fullName = user?.fullName || t("accountNavigation.guest");

  return (
    <Box component="nav" aria-label={t("accountNavigation.aria")} sx={{ minWidth: 0 }}>
      <Box sx={{ display: { xs: "none", md: "block" } }}>
        <SidebarCard fullName={fullName} activePath={activePath} onLogout={logOut} />
      </Box>
      <Box sx={{ display: { xs: "block", md: "none" } }}>
        <SegmentedControl
          fullWidth
          ariaLabel={t("accountNavigation.aria")}
          value={activePath}
          onChange={goTo}
          options={accountLinks.map((l) => ({ value: l.to, label: t(l.shortKey) }))}
        />
      </Box>
    </Box>
  );
};

export default AccountSidebar;
