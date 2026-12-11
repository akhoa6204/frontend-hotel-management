import { Box } from "@mui/material";
import { useTranslation } from "react-i18next";
import type { AppLanguage } from "../../../i18n";
import { glaze } from "../../../clientTheme";

const LanguageSwitcher = () => {
  const { t, i18n } = useTranslation("client");
  const language: AppLanguage = i18n.resolvedLanguage === "en" ? "en" : "vi";

  return (
    <Box
      role="group"
      aria-label={t("header.language.label")}
      sx={{ display: "flex", alignItems: "center", p: 0.5, border: `1px solid ${glaze.line}`, borderRadius: 999 }}
    >
      {(["vi", "en"] as const).map((option) => {
        const active = language === option;
        return (
          <Box
            component="button"
            type="button"
            key={option}
            aria-label={t(`header.language.${option}`)}
            aria-pressed={active}
            onClick={() => void i18n.changeLanguage(option)}
            sx={{
              border: 0,
              minWidth: 40,
              height: 36,
              px: 1,
              borderRadius: 999,
              bgcolor: active ? glaze.cobalt : "transparent",
              color: active ? glaze.bg : glaze.muted,
              font: "inherit",
              fontSize: 12,
              fontWeight: 700,
              letterSpacing: ".06em",
              cursor: "pointer",
              "&:focus-visible": { outline: `2px solid ${glaze.cobaltLight}`, outlineOffset: 1 },
            }}
          >
            {option.toUpperCase()}
          </Box>
        );
      })}
    </Box>
  );
};

export default LanguageSwitcher;
