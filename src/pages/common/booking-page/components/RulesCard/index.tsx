import NightsStayOutlinedIcon from "@mui/icons-material/NightsStayOutlined";
import PetsOutlinedIcon from "@mui/icons-material/PetsOutlined";
import { Box, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import FormSection from "../FormSection";
import { glaze } from "../../../../../clientTheme";

const policies = [
  { labelKey: "quietHours", valueKey: "quietHoursValue", icon: NightsStayOutlinedIcon },
  { labelKey: "pets", valueKey: "petsValue", icon: PetsOutlinedIcon },
];

const RulesCard = () => {
  const { t } = useTranslation("client");

  return (
    <FormSection id="stay-policies-title" index={3} title={t("booking.policies.title")} description={t("booking.policies.description")}>
      <Box component="ul" sx={{ m: 0, p: 0, listStyle: "none", display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 1.25 }}>
        {policies.map(({ labelKey, valueKey, icon: Icon }) => (
          <Box component="li" key={labelKey} sx={{ display: "flex", gap: 1.5, alignItems: "center", p: 1.75, border: `1px solid ${glaze.line}`, borderRadius: "14px" }}>
            <Icon sx={{ color: glaze.cobalt, fontSize: 21 }} />
            <Box>
              <Typography sx={{ fontSize: 13, color: "text.secondary" }}>{t(`booking.policies.${labelKey}`)}</Typography>
              <Typography fontWeight={600}>{t(`booking.policies.${valueKey}`)}</Typography>
            </Box>
          </Box>
        ))}
      </Box>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 2.5, lineHeight: 1.7 }}>
        {t("booking.policies.confirmation")}
      </Typography>
    </FormSection>
  );
};

export default RulesCard;
