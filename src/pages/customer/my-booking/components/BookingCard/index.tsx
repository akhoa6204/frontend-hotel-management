import { BgRoom } from "@assets/images";
import type { BookingResponse } from "@constant/response/BookingResponse";
import { ArchFrame, StatusPill, bookingStatusTone } from "@components/client-ui";
import { Box, Button, ButtonBase, Stack, Typography } from "@mui/material";
import { diffNights, fmtVND } from "@utils/format";
import { getBookingReviewAction } from "@utils/bookingReview";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { glaze, serif } from "../../../../../clientTheme";

interface BookingCardProps {
  booking: BookingResponse;
  onCancel?: () => void;
  onClick?: () => void;
  onReview?: () => void;
  onViewReview?: () => void;
  onReBook?: () => void;
  reviewId?: number;
}

const unsuitableImagePattern = /(meme|joke|giphy|tenor|\.gif(?:\?|$))/i;
const label = { fontSize: 11, letterSpacing: ".14em", fontWeight: 600, color: glaze.muted, textTransform: "uppercase" } as const;

const BookingCard = ({ booking, onCancel, onClick, onReview, onViewReview, onReBook, reviewId }: BookingCardProps) => {
  const { t, i18n } = useTranslation("client");
  const displayDate = (value: string) =>
    new Intl.DateTimeFormat(i18n.resolvedLanguage === "en" ? "en-US" : "vi-VN", { day: "2-digit", month: "short", year: "numeric" }).format(new Date(value));
  const [imageFailed, setImageFailed] = useState(false);
  const roomType = booking.room.roomType;
  const suitableImage = roomType.roomTypeImages?.find((image) => image.url && !unsuitableImagePattern.test(image.url));
  const nights = diffNights(booking.checkInDate, booking.checkOutDate);
  const roomAmount = Number(booking.roomAmount ?? 0);
  const discount = Number(booking.roomDiscountAmount ?? 0);
  const total = Number(booking.finalAmount ?? booking.roomFinalAmount ?? Math.max(0, roomAmount - discount));
  const remaining = Number(booking.remainingAmount ?? 0);
  const reviewAction = getBookingReviewAction(booking, booking.id, reviewId === undefined ? undefined : { id: reviewId });

  return (
    <Box
      component="article"
      sx={{
        display: "grid",
        gridTemplateColumns: { xs: "96px minmax(0,1fr)", sm: "140px minmax(0,1fr)" },
        gap: { xs: 2, sm: 3 },
        p: { xs: 2, sm: 2.5 },
        bgcolor: glaze.card,
        border: `1px solid ${glaze.line}`,
        borderRadius: "22px",
        transition: "border-color .2s",
        "&:hover": { borderColor: glaze.cobalt },
      }}
    >
      <ButtonBase onClick={onClick} aria-label={t("myBookings.actions.viewDetails")} sx={{ display: "block", alignSelf: "start", borderRadius: "999px 999px 0 0" }}>
        <ArchFrame
          src={imageFailed || !suitableImage ? BgRoom : suitableImage.url}
          alt={t("myBookings.card.roomImageAlt", { room: roomType.name })}
          onImageError={() => setImageFailed(true)}
          ratio="4 / 5"
          sx={{ p: { xs: "4px", sm: "6px" } }}
        />
      </ButtonBase>

      <Box sx={{ minWidth: 0 }}>
        <StatusPill tone={bookingStatusTone[booking.status]}>{t(`myBookings.status.${booking.status}`)}</StatusPill>
        <Typography component="h2" sx={{ mt: 1, fontFamily: serif, fontSize: { xs: 22, sm: 26 }, lineHeight: 1.2, overflowWrap: "anywhere" }}>
          {roomType.name}
        </Typography>
        <Typography color="text.secondary" variant="body2" sx={{ mt: 0.25, overflowWrap: "anywhere" }}>
          {t("myBookings.card.roomAndCode", { room: booking.room.name, code: booking.bookingCode })}
        </Typography>

        <Stack direction="row" spacing={{ xs: 2, sm: 3 }} sx={{ mt: 1.75 }} flexWrap="wrap" useFlexGap>
          <Box><Typography sx={label}>{t("myBookings.card.checkIn")}</Typography><Typography sx={{ fontFamily: serif, fontSize: 17 }}>{displayDate(booking.checkInDate)}</Typography></Box>
          <Box><Typography sx={label}>{t("myBookings.card.checkOut")}</Typography><Typography sx={{ fontFamily: serif, fontSize: 17 }}>{displayDate(booking.checkOutDate)}</Typography></Box>
        </Stack>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75 }}>
          {t("myBookings.card.staySummary", { nights, guests: roomType.capacity })}
        </Typography>
      </Box>

      <Stack
        direction={{ xs: "column", sm: "row" }}
        alignItems={{ sm: "flex-end" }}
        justifyContent="space-between"
        gap={2}
        sx={{ gridColumn: "1 / -1", pt: 2, borderTop: `1px dashed ${glaze.dashed}` }}
      >
        <Box>
          <Typography sx={label}>{t("myBookings.card.total")}</Typography>
          <Typography sx={{ fontFamily: serif, fontSize: 22 }}>{fmtVND(total)} VND</Typography>
          {discount > 0 && <Typography variant="caption" sx={{ color: glaze.success, display: "block" }}>{t("myBookings.card.discount", { amount: fmtVND(discount) })}</Typography>}
          {remaining > 0 && <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>{t("myBookings.card.remaining", { amount: fmtVND(remaining) })}</Typography>}
        </Box>
        <Stack direction={{ xs: "column", sm: "row" }} spacing={1} sx={{ width: { xs: 1, sm: "auto" }, "& .MuiButton-root": { width: { xs: 1, sm: "auto" }, whiteSpace: "nowrap" } }}>
          {booking.status === "CONFIRMED" && onCancel && (
            <Button color="error" variant="text" onClick={onCancel}>{t("myBookings.actions.cancelBooking")}</Button>
          )}
          {(booking.status === "CHECKED_OUT" || booking.status === "CANCELLED") && (
            <Button variant="text" onClick={onReBook}>{t("myBookings.actions.bookAgain")}</Button>
          )}
          {booking.status === "CHECKED_OUT" && reviewAction.type === "view" && <Button variant="outlined" onClick={onViewReview}>{t("myBookings.actions.viewReview")}</Button>}
          <Button variant={booking.status === "CHECKED_OUT" && reviewAction.type === "write" ? "outlined" : "contained"} onClick={onClick}>{t("myBookings.actions.viewDetails")}</Button>
          {booking.status === "CHECKED_OUT" && reviewAction.type === "write" && <Button variant="contained" onClick={onReview}>{t("myBookings.actions.writeReview")}</Button>}
        </Stack>
      </Stack>
    </Box>
  );
};

export default BookingCard;
