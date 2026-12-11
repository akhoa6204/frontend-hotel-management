import { useState } from "react";
import { BgRoom } from "@assets/images";
import type { BookingResponse } from "@constant/response/BookingResponse";
import { ArchFrame, Eyebrow } from "@components/client-ui";
import { Box, Stack, Typography } from "@mui/material";
import { diffNights, fmtVND, formatDate } from "@utils/format";
import { useTranslation } from "react-i18next";
import { glaze, serif } from "../../../../../clientTheme";

interface Props {
  booking: BookingResponse;
  finalTotal: number;
}

const inappropriateImagePattern = /(meme|joke|giphy|tenor|\.gif(?:\?|$))/i;
const label = { fontSize: 11.5, letterSpacing: ".14em", fontWeight: 600, color: glaze.muted, textTransform: "uppercase" } as const;

const PaymentReservationSummary = ({ booking, finalTotal }: Props) => {
  const { t } = useTranslation("client");
  const [imageFailed, setImageFailed] = useState(false);
  const roomType = booking.room.roomType;
  const suitableImage = roomType.roomTypeImages?.find(
    (image) => image.url && !inappropriateImagePattern.test(`${image.url} ${image.alt ?? ""}`),
  );
  const nights = diffNights(booking.checkInDate, booking.checkOutDate);

  return (
    <Box component="aside" aria-labelledby="payment-reservation-title" sx={{ position: { md: "sticky" }, top: { md: 96 }, p: { xs: 2.5, sm: 3 }, bgcolor: glaze.card, border: `1px solid ${glaze.line}`, borderRadius: "22px" }}>
      <Box sx={{ display: "grid", gridTemplateColumns: "88px minmax(0,1fr)", gap: 2, alignItems: "end" }}>
        <ArchFrame src={imageFailed || !suitableImage ? BgRoom : suitableImage.url} alt={suitableImage?.alt || t("payment.summary.roomImageAlt", { room: roomType.name })} onImageError={() => setImageFailed(true)} ratio="4 / 5" sx={{ p: "5px" }} />
        <Box sx={{ minWidth: 0, pb: 0.5 }}>
          <Box id="payment-reservation-title"><Eyebrow>{t("payment.summary.eyebrow")}</Eyebrow></Box>
          <Typography variant="h4" component="h2" sx={{ mt: 0.5 }}>{roomType.name}</Typography>
          <Typography variant="body2" color="text.secondary">{t("payment.summary.capacity")}: {t("payment.summary.guests", { count: roomType.capacity })}</Typography>
        </Box>
      </Box>

      <Box sx={{ my: 2.5, py: 2, borderTop: `1px solid ${glaze.line}`, borderBottom: `1px solid ${glaze.line}`, display: "grid", gridTemplateColumns: "1fr auto 1fr", alignItems: "center", columnGap: 1.5 }}>
        <Box><Typography sx={label}>{t("payment.summary.checkIn")}</Typography><Typography sx={{ fontFamily: serif, fontSize: 18, whiteSpace: "nowrap" }}>{formatDate(booking.checkInDate)}</Typography></Box>
        <Box sx={{ px: 1.25, py: 0.5, border: `1px solid ${glaze.lineCool}`, borderRadius: 999, fontSize: 12.5, color: glaze.cobalt, fontWeight: 600, whiteSpace: "nowrap" }}>{t("payment.summary.nights", { count: nights })}</Box>
        <Box sx={{ textAlign: "right" }}><Typography sx={label}>{t("payment.summary.checkOut")}</Typography><Typography sx={{ fontFamily: serif, fontSize: 18, whiteSpace: "nowrap" }}>{formatDate(booking.checkOutDate)}</Typography></Box>
      </Box>

      <Typography sx={label}>{t("payment.summary.guestInfo")}</Typography>
      <Stack spacing={0.5} sx={{ mt: 1, color: "text.secondary" }}>
        <Typography variant="body2" sx={{ color: glaze.ink, fontWeight: 600 }}>{booking.guestName}</Typography>
        {booking.guestPhone && <Typography variant="body2">{booking.guestPhone}</Typography>}
        {booking.guestEmail && <Typography variant="body2" sx={{ overflowWrap: "anywhere" }}>{booking.guestEmail}</Typography>}
      </Stack>

      <Stack direction="row" justifyContent="space-between" alignItems="baseline" spacing={2} sx={{ mt: 2.5, pt: 2, borderTop: `1px dashed ${glaze.dashed}` }}>
        <Typography color="text.secondary">{t("payment.summary.totalStay")}</Typography>
        <Typography sx={{ fontFamily: serif, fontSize: 24, whiteSpace: "nowrap" }}>{fmtVND(finalTotal)} VND</Typography>
      </Stack>
    </Box>
  );
};

export default PaymentReservationSummary;
