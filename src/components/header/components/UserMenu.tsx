import { useState } from "react";
import { Avatar, ButtonBase, Divider, ListItemIcon, ListItemText, Menu, MenuItem, Typography } from "@mui/material";
import PersonOutline from "@mui/icons-material/PersonOutline";
import LockReset from "@mui/icons-material/LockReset";
import Logout from "@mui/icons-material/Logout";
import { useTranslation } from "react-i18next";
import { glaze } from "../../../clientTheme";
import { useHeaderContext } from "../HeaderContext";

const UserMenu = () => {
  const { t } = useTranslation("client");
  const { user, goProfile, goChangePassword, logOut } = useHeaderContext();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);
  const userName = user?.fullName || t("header.account.guest");

  const choose = (action: () => void) => () => {
    setAnchorEl(null);
    action();
  };

  return (
    <>
      <ButtonBase
        aria-label={t("header.account.openMenu", { name: userName })}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={(e) => setAnchorEl(e.currentTarget)}
        sx={{ gap: 1, minHeight: 44, px: 1, borderRadius: 999, "&:hover": { bgcolor: glaze.info } }}
      >
        <Avatar sx={{ width: 32, height: 32, bgcolor: glaze.cobalt, color: glaze.bg, fontSize: 14 }}>
          {userName[0]?.toUpperCase() ?? "U"}
        </Avatar>
        <Typography component="span" sx={{ fontWeight: 600, fontSize: 14, maxWidth: 140 }} noWrap>
          {userName}
        </Typography>
      </ButtonBase>

      <Menu
        open={open}
        anchorEl={anchorEl}
        onClose={() => setAnchorEl(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
        slotProps={{ paper: { sx: { mt: 1.5, minWidth: 220, borderRadius: "16px", border: `1px solid ${glaze.line}` } } }}
      >
        <MenuItem onClick={choose(goProfile)} sx={{ minHeight: 44 }}>
          <ListItemIcon><PersonOutline fontSize="small" /></ListItemIcon>
          <ListItemText primary={t("header.account.profile")} />
        </MenuItem>
        <MenuItem onClick={choose(goChangePassword)} sx={{ minHeight: 44 }}>
          <ListItemIcon><LockReset fontSize="small" /></ListItemIcon>
          <ListItemText primary={t("header.account.changePassword")} />
        </MenuItem>
        <Divider />
        <MenuItem onClick={choose(logOut)} sx={{ minHeight: 44, color: glaze.error }}>
          <ListItemIcon><Logout fontSize="small" sx={{ color: glaze.error }} /></ListItemIcon>
          <ListItemText primary={t("header.account.logout")} />
        </MenuItem>
      </Menu>
    </>
  );
};

export default UserMenu;
