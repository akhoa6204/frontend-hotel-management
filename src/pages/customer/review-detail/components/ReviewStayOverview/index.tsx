import { BgRoom } from "@assets/images";
import type { BookingResponse } from "@constant/response/BookingResponse";
import { ArchFrame } from "@components/client-ui";
import { Box, Typography } from "@mui/material";
import { diffNights } from "@utils/format";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { glaze, serif } from "../../../../../clientTheme";

interface ReviewStayOverviewProps {
  booking: BookingResponse;
}

const unsuitableImagePattern = /(meme|joke|giphy|tenor|\.gif(?:\?|$))/i;

const ReviewStayOverview = ({ booking }: ReviewStayOverviewProps) => {
  const { t, i18n } = useTranslation("client");
  const displayDate = (value: string) =>
    new Intl.DateTimeFormat(i18n.resolvedLanguage === "en" ? "en-US" : "vi-VN", { day: "2-digit", month: "short", year: "numeric" }).format(new Date(value));
  const [imageFailed, setImageFailed] = useState(false);
  const roomImage = booking.room.roomType.roomTypeImages?.find((image) => image.url && !unsuitableImagePattern.test(image.url));
  const nights = diffNights(booking.checkInDate, booking.checkOutDate);

  return (
    <Box component="section" aria-label={t("reviews.stay.aria")} sx={{ display: "grid", gridTemplateColumns: { xs: "84px minmax(0,1fr)", sm: "120px minmax(0,1fr)" }, gap: { xs: 2, sm: 3 }, alignItems: "center", p: { xs: 2, sm: 2.5 }, bgcolor: glaze.info, border: `1px solid ${glaze.lineCool}`, borderRadius: "22px" }}>
      <ArchFrame src={imageFailed || !roomImage ? BgRoom : roomImage.url} alt={t("reviews.stay.roomImageAlt", { room: booking.room.roomType.name })} onImageError={() => setImageFailed(true)} ratio="4 / 5" sx={{ p: { xs: "4px", sm: "6px" } }} />
      <Box sx={{ minWidth: 0 }}>
        <Typography component="h2" sx={{ fontFamily: serif, fontSize: { xs: 22, md: 28 }, lineHeight: 1.2, overflowWrap: "anywhere" }}>{booking.room.roomType.name}</Typography>
        <Typography color="text.secondary" variant="body2" sx={{ mt: 0.5, overflowWrap: "anywhere" }}>
          {t("reviews.stay.roomAndCode", { room: booking.room.name, code: booking.bookingCode })}
        </Typography>
        <Typography sx={{ mt: 1.25, fontFamily: serif, fontSize: { xs: 16, sm: 18 } }}>
          {displayDate(booking.checkInDate)} – {displayDate(booking.checkOutDate)}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {t("reviews.stay.nights", { count: nights })} · {t("reviews.stay.capacity", { count: booking.room.roomType.capacity })}
        </Typography>
      </Box>
    </Box>
  );
};

export default ReviewStayOverview;
