import { useState } from "react";
import { BgRoom } from "@assets/images";
import { ArchFrame, Eyebrow } from "@components/client-ui";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import { Box, Button, Typography } from "@mui/material";
import { diffNights } from "@utils/format";
import { useTranslation } from "react-i18next";
import { glaze } from "../../../../../clientTheme";
import { useBookingContext } from "../../BookingContext";
import PriceLines from "../PriceLines";
import StayDates from "../StayDates";

const inappropriateImagePattern = /(meme|joke|giphy|tenor|\.gif(?:\?|$))/i;

/** Desktop sidebar: room in an arch, dates, price and the submit button. `embedded` drops the frame and button for the mobile drawer. */
const ReservationSummary = ({ embedded = false }: { embedded?: boolean }) => {
  const { t } = useTranslation("client");
  const { room, bookingForm, pricing, loadingQuote, loadingCreateBooking } = useBookingContext();
  const [imageFailed, setImageFailed] = useState(false);
  if (!room) return null;
  const suitableImage = room.roomType.roomTypeImages?.find(
    (image) => image.url && !inappropriateImagePattern.test(`${image.url} ${image.alt ?? ""}`),
  );
  const nights = pricing?.nights ?? diffNights(bookingForm.checkInDate, bookingForm.checkOutDate);

  return (
    <Box
      component={embedded ? "div" : "aside"}
      aria-labelledby={embedded ? undefined : "reservation-summary-title"}
      sx={embedded ? {} : { position: "sticky", top: 96, p: 3, bgcolor: glaze.card, border: `1px solid ${glaze.cobalt}`, borderRadius: "22px" }}
    >
      <Box sx={{ display: "grid", gridTemplateColumns: "96px minmax(0,1fr)", gap: 2, alignItems: "end" }}>
        <ArchFrame
          src={imageFailed || !suitableImage ? BgRoom : suitableImage.url}
          alt={suitableImage?.alt || t("booking.summary.roomImageAlt", { room: room.roomType.name })}
          onImageError={() => setImageFailed(true)}
          ratio="4 / 5"
          sx={{ p: "5px" }}
        />
        <Box sx={{ minWidth: 0, pb: 0.5 }}>
          <Box id="reservation-summary-title"><Eyebrow>{t("booking.summary.eyebrow")}</Eyebrow></Box>
          <Typography variant="h4" component="h2" sx={{ mt: 0.5 }}>{room.roomType.name}</Typography>
          <Typography variant="body2" color="text.secondary">{t("booking.summary.capacity", { count: room.roomType.capacity })}</Typography>
        </Box>
      </Box>
      <Box sx={{ my: 2.5, py: 2.5, borderTop: `1px solid ${glaze.line}`, borderBottom: `1px solid ${glaze.line}` }}>
        <StayDates checkIn={bookingForm.checkInDate} checkOut={bookingForm.checkOutDate} nights={nights} />
      </Box>
      <PriceLines />
      {!embedded && (
        <>
          <Button type="submit" variant="contained" size="large" fullWidth disabled={!pricing || loadingQuote || loadingCreateBooking} endIcon={<ArrowForwardRoundedIcon />} sx={{ mt: 3 }}>
            {loadingCreateBooking ? t("booking.actions.creating") : t("booking.actions.continueToPayment")}
          </Button>
          <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 1.5, textAlign: "center", lineHeight: 1.6 }}>
            {t("booking.summary.paymentReviewNote")}
          </Typography>
        </>
      )}
    </Box>
  );
};

export default ReservationSummary;
