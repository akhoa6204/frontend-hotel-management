import { Box } from "@mui/material";
import { useTranslation } from "react-i18next";
import { glaze, serif } from "../../../clientTheme";
import { useHeaderContext } from "../HeaderContext";
import { navLinks } from "../useHeader";

/** Section links. Inline on desktop; large serif list inside the mobile menu. */
const NavLinks = ({ mobile = false }: { mobile?: boolean }) => {
  const { t } = useTranslation("client");
  const { isActive, closeMenu } = useHeaderContext();

  return (
    <Box component="nav" sx={{ display: "flex", flexDirection: mobile ? "column" : "row", gap: mobile ? 0 : 3.5 }}>
      {navLinks.map((n, i) => {
        const active = isActive(n.link);
        return (
          <Box
            key={n.link}
            component="a"
            href={n.link}
            aria-current={active ? "page" : undefined}
            onClick={mobile ? closeMenu : undefined}
            sx={{
              position: "relative",
              display: "flex",
              alignItems: "center",
              gap: 2,
              minHeight: mobile ? 60 : 44,
              textDecoration: "none",
              color: active ? glaze.cobalt : glaze.ink,
              fontFamily: mobile ? serif : undefined,
              fontSize: mobile ? 26 : 14.5,
              fontWeight: mobile ? 300 : 500,
              borderBottom: mobile ? `1px solid ${glaze.lineSoft}` : "none",
              "&:hover": { color: glaze.cobalt },
              "&:focus-visible": { outline: `2px solid ${glaze.cobaltLight}`, outlineOffset: 2, borderRadius: 1 },
              ...(!mobile && {
                "&::after": {
                  content: '""',
                  position: "absolute",
                  left: 0,
                  right: 0,
                  bottom: 8,
                  height: "1px",
                  bgcolor: glaze.cobalt,
                  transform: active ? "scaleX(1)" : "scaleX(0)",
                  transformOrigin: "left",
                  transition: "transform .2s",
                },
                "&:hover::after": { transform: "scaleX(1)" },
              }),
            }}
          >
            {mobile && (
              <Box component="span" sx={{ fontFamily: serif, fontSize: 14, fontStyle: "italic", color: glaze.dashed, width: 22 }}>
                {String(i + 1).padStart(2, "0")}
              </Box>
            )}
            {t(`header.${n.labelKey}`)}
          </Box>
        );
      })}
    </Box>
  );
};

export default NavLinks;
