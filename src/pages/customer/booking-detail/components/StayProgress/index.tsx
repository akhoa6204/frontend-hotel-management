import { Box, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import { glaze, serif } from "../../../../../clientTheme";
import { useBookingDetailContext } from "../../BookingDetailContext";

/** Booked → checked in → checked out, with arch markers. Vertical on phones. */
const StayProgress = () => {
  const { t } = useTranslation("client");
  const { booking } = useBookingDetailContext();
  if (!booking) return null;
  const cancelled = booking.status === "CANCELLED";
  const steps = cancelled
    ? [{ key: "booked", on: true }, { key: "cancelled", on: true }]
    : [
        { key: "booked", on: true },
        { key: "checkedIn", on: booking.status === "CHECKED_IN" || booking.status === "CHECKED_OUT" },
        { key: "checkedOut", on: booking.status === "CHECKED_OUT" },
      ];

  return (
    <Box component="ol" sx={{ listStyle: "none", m: 0, p: 0, display: "flex", flexDirection: { xs: "column", sm: "row" }, gap: { xs: 0, sm: 1.5 } }}>
      {steps.map((s, i) => {
        const isCancel = s.key === "cancelled";
        const color = isCancel ? glaze.error : glaze.cobalt;
        return (
          <Box component="li" key={s.key} sx={{ display: "flex", flexDirection: { xs: "column", sm: "row" }, alignItems: { sm: "flex-end" }, gap: { sm: 1.5 }, flex: { sm: i < steps.length - 1 ? 1 : "none" } }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.25 }}>
              <Box aria-hidden sx={{ flex: "none", width: 28, height: 34, borderRadius: "999px 999px 0 0", border: `1px solid ${s.on ? color : glaze.line}`, bgcolor: s.on ? color : "transparent", color: glaze.bg, display: "flex", alignItems: "flex-end", justifyContent: "center", pb: 0.5, fontFamily: serif, fontStyle: "italic", fontSize: 14 }}>
                {s.on ? (isCancel ? "×" : "✓") : ""}
              </Box>
              <Typography sx={{ fontSize: 14, fontWeight: s.on ? 600 : 500, color: s.on ? glaze.ink : glaze.muted, whiteSpace: "nowrap" }}>
                {t(`bookingDetail.timeline.${s.key}`)}
              </Typography>
            </Box>
            {i < steps.length - 1 && (
              <Box aria-hidden sx={{ bgcolor: steps[i + 1].on ? color : glaze.line, width: { xs: "1px", sm: "auto" }, height: { xs: 18, sm: "1px" }, ml: { xs: "14px", sm: 0 }, mb: { sm: "6px" }, flex: { sm: 1 }, minWidth: { sm: 24 } }} />
            )}
          </Box>
        );
      })}
    </Box>
  );
};

export default StayProgress;
