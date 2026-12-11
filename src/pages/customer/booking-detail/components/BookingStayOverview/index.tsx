import { BgRoom } from "@assets/images";
import type { BookingResponse } from "@constant/response/BookingResponse";
import { ArchFrame } from "@components/client-ui";
import { Box, Typography } from "@mui/material";
import { diffNights } from "@utils/format";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { glaze, serif } from "../../../../../clientTheme";
import StayProgress from "../StayProgress";

interface Props { booking: BookingResponse }

const unsuitableImagePattern = /(meme|joke|giphy|tenor|\.gif(?:\?|$))/i;
const label = { fontSize: 11.5, letterSpacing: ".14em", fontWeight: 600, color: glaze.muted, textTransform: "uppercase" } as const;

const BookingStayOverview = ({ booking }: Props) => {
  const { t, i18n } = useTranslation("client");
  const displayDate = (value: string) =>
    new Intl.DateTimeFormat(i18n.resolvedLanguage === "en" ? "en-US" : "vi-VN", { day: "2-digit", month: "short", year: "numeric" }).format(new Date(value));
  const [imageFailed, setImageFailed] = useState(false);
  const suitableImage = booking.room.roomType.roomTypeImages?.find((image) => image.url && !unsuitableImagePattern.test(image.url));
  const nights = diffNights(booking.checkInDate, booking.checkOutDate);

  return (
    <Box component="section" sx={{ p: { xs: 2, sm: 3 }, bgcolor: glaze.card, border: `1px solid ${glaze.cobalt}`, borderRadius: "22px", display: "grid", gridTemplateColumns: { xs: "100px minmax(0,1fr)", sm: "180px minmax(0,1fr)" }, gap: { xs: 2, sm: 3.5 }, alignItems: "center" }}>
      <ArchFrame
        src={imageFailed || !suitableImage ? BgRoom : suitableImage.url}
        alt={t("bookingDetail.stay.roomImageAlt", { room: booking.room.roomType.name })}
        onImageError={() => setImageFailed(true)}
        ratio="4 / 5"
        sx={{ p: { xs: "4px", sm: "7px" }, alignSelf: "start" }}
      />
      <Box sx={{ minWidth: 0 }}>
        <Typography sx={label}>{t("bookingDetail.stay.room", { room: booking.room.name })}</Typography>
        <Box sx={{ mt: 1.5, display: "flex", flexWrap: "wrap", gap: { xs: 2, sm: 4 } }}>
          <Box><Typography sx={label}>{t("bookingDetail.stay.checkIn")}</Typography><Typography sx={{ fontFamily: serif, fontSize: { xs: 19, sm: 24 } }}>{displayDate(booking.checkInDate)}</Typography></Box>
          <Box><Typography sx={label}>{t("bookingDetail.stay.checkOut")}</Typography><Typography sx={{ fontFamily: serif, fontSize: { xs: 19, sm: 24 } }}>{displayDate(booking.checkOutDate)}</Typography></Box>
        </Box>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
          {t("bookingDetail.stay.nights", { count: nights })} · {t("bookingDetail.stay.capacity", { count: booking.room.roomType.capacity })}
        </Typography>
        <Box sx={{ mt: 2.5, pt: 2, borderTop: `1px dashed ${glaze.dashed}`, display: { xs: "none", sm: "block" } }}>
          <StayProgress />
        </Box>
      </Box>
      <Box sx={{ gridColumn: "1 / -1", pt: 2, borderTop: `1px dashed ${glaze.dashed}`, display: { xs: "block", sm: "none" } }}>
        <StayProgress />
      </Box>
    </Box>
  );
};

export default BookingStayOverview;
