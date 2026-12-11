import { Box, Button, Collapse, Typography } from "@mui/material";
import { formatDate } from "@utils/format";
import { useTranslation } from "react-i18next";
import { glaze, serif } from "../../../../../clientTheme";
import { useBookingContext } from "../../BookingContext";
import ReservationSummary from "../ReservationSummary";

/** Tablet and phone: one-line stay summary that opens to the full breakdown. */
const CompactSummary = () => {
  const { t } = useTranslation("client");
  const { room, bookingForm, summaryOpen, toggleSummary } = useBookingContext();
  if (!room) return null;
  return (
    <Box sx={{ display: { xs: "block", md: "none" }, border: `1px solid ${glaze.cobalt}`, borderRadius: "18px", bgcolor: glaze.card, overflow: "hidden" }}>
      <Box sx={{ display: "flex", alignItems: "center", gap: 2, p: 1.5, pl: 2.25 }}>
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Typography sx={{ fontFamily: serif, fontSize: 19, lineHeight: 1.25 }} noWrap>{room.roomType.name}</Typography>
          <Typography sx={{ fontSize: 13, color: "text.secondary" }} noWrap>
            {formatDate(bookingForm.checkInDate)} – {formatDate(bookingForm.checkOutDate)}
          </Typography>
        </Box>
        <Button variant="outlined" onClick={toggleSummary} aria-expanded={summaryOpen} aria-controls="booking-summary-details" sx={{ flex: "none" }}>
          {summaryOpen ? t("booking.summary.hideDetails") : t("booking.summary.showDetails")}
        </Button>
      </Box>
      <Collapse in={summaryOpen} id="booking-summary-details">
        <Box sx={{ p: 2.25, pt: 2, borderTop: `1px dashed ${glaze.dashed}` }}>
          <ReservationSummary embedded />
        </Box>
      </Collapse>
    </Box>
  );
};

export default CompactSummary;
