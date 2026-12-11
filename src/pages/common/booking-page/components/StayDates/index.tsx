import { Box, Typography } from "@mui/material";
import { formatDate } from "@utils/format";
import { useTranslation } from "react-i18next";
import { glaze, serif } from "../../../../../clientTheme";

/** Check-in → nights → check-out row. */
const StayDates = ({ checkIn, checkOut, nights }: { checkIn: string; checkOut: string; nights: number }) => {
  const { t } = useTranslation("client");
  const cell = (label: string, value: string, align: "left" | "right") => (
    <Box sx={{ textAlign: align, minWidth: 0 }}>
      <Typography sx={{ fontSize: 11.5, letterSpacing: ".14em", fontWeight: 600, color: glaze.muted, textTransform: "uppercase" }}>{label}</Typography>
      <Typography sx={{ mt: 0.5, fontFamily: serif, fontSize: { xs: 17, sm: 19 }, whiteSpace: "nowrap" }}>{value}</Typography>
    </Box>
  );
  return (
    <Box sx={{ display: "grid", gridTemplateColumns: "1fr auto 1fr", alignItems: "center", columnGap: 1.5 }}>
      {cell(t("booking.summary.checkIn"), formatDate(checkIn), "left")}
      <Box sx={{ textAlign: "center", px: 1.25, py: 0.5, border: `1px solid ${glaze.lineCool}`, borderRadius: 999, fontSize: 12.5, color: glaze.cobalt, fontWeight: 600, whiteSpace: "nowrap" }}>
        {t("booking.summary.nights", { count: nights })}
      </Box>
      {cell(t("booking.summary.checkOut"), formatDate(checkOut), "right")}
    </Box>
  );
};

export default StayDates;
