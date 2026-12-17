import HotelReply from "@components/HotelReply";
import { BgRoom } from "@assets/images";
import type { ReviewResponse } from "@constant/response/ReviewResponse";
import { ArchFrame } from "@components/client-ui";
import { Box, Button, ButtonBase, Rating, Stack, Typography } from "@mui/material";
import { diffNights } from "@utils/format";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { glaze, serif } from "../../../../../clientTheme";

interface ReviewCardProps {
  review: ReviewResponse;
  onView: () => void;
}

const unsuitableImagePattern = /(meme|joke|giphy|tenor|\.gif(?:\?|$))/i;

const ReviewCard = ({ review, onView }: ReviewCardProps) => {
  const { t, i18n } = useTranslation("client");
  const displayDate = (value: string) =>
    new Intl.DateTimeFormat(i18n.resolvedLanguage === "en" ? "en-US" : "vi-VN", { day: "2-digit", month: "short", year: "numeric" }).format(new Date(value));
  const [imageFailed, setImageFailed] = useState(false);
  const { booking } = review;
  const suitableImage = booking.room.roomType.roomTypeImages?.find((image) => image.url && !unsuitableImagePattern.test(image.url));
  const nights = diffNights(booking.checkInDate, booking.checkOutDate);

  return (
    <Box
      component="article"
      sx={{
        display: "grid",
        gridTemplateColumns: { xs: "88px minmax(0,1fr)", sm: "130px minmax(0,1fr)" },
        gap: { xs: 2, sm: 3 },
        p: { xs: 2, sm: 2.5 },
        bgcolor: glaze.card,
        border: `1px solid ${glaze.line}`,
        borderRadius: "22px",
        "&:hover": { borderColor: glaze.cobalt },
      }}
    >
      <ButtonBase onClick={onView} aria-label={t("reviews.actions.viewDetails")} sx={{ display: "block", alignSelf: "start", borderRadius: "999px 999px 0 0" }}>
        <ArchFrame src={imageFailed || !suitableImage ? BgRoom : suitableImage.url} alt={t("reviews.stay.roomImageAlt", { room: booking.room.roomType.name })} onImageError={() => setImageFailed(true)} ratio="4 / 5" sx={{ p: { xs: "4px", sm: "6px" } }} />
      </ButtonBase>

      <Box sx={{ minWidth: 0 }}>
        <Stack direction="row" alignItems="center" spacing={1}>
          <Rating value={review.overall} max={5} precision={1} readOnly size="small" aria-label={t("reviews.rating.aria", { value: review.overall })} sx={{ color: glaze.cobalt }} />
          <Typography sx={{ fontSize: 13.5, fontWeight: 700 }}>{review.overall}/5</Typography>
        </Stack>
        <Typography component="h2" sx={{ mt: 0.75, fontFamily: serif, fontSize: { xs: 22, sm: 26 }, lineHeight: 1.2, overflowWrap: "anywhere" }}>
          {booking.room.roomType.name}
        </Typography>
        <Typography color="text.secondary" variant="body2" sx={{ mt: 0.25 }}>
          {displayDate(booking.checkInDate)} – {displayDate(booking.checkOutDate)} · {t("reviews.stay.completedSummary", { count: nights })}
        </Typography>
        <Typography sx={{ mt: 1.25, fontFamily: serif, fontStyle: "italic", color: glaze.ink, fontSize: { xs: 16, sm: 17 }, lineHeight: 1.6, display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden", overflowWrap: "anywhere" }}>
          “{review.comment || t("reviews.comment.noComment")}”
        </Typography>
        {review.reply?.content && (
          <HotelReply label={t("reviews.comment.hotelReply")} content={review.reply.content} />
        )}
      </Box>

      <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" alignItems={{ sm: "center" }} gap={1.5} sx={{ gridColumn: "1 / -1", pt: 1.75, borderTop: `1px dashed ${glaze.dashed}` }}>
        <Typography variant="caption" color="text.secondary">
          {t("reviews.stay.roomAndCode", { room: booking.room.name, code: booking.bookingCode })} · {t("reviews.comment.reviewDate", { date: displayDate(review.createdAt) })}
        </Typography>
        <Button variant="outlined" onClick={onView} sx={{ width: { xs: 1, sm: "auto" }, flex: "none" }}>
          {t("reviews.actions.viewDetails")}
        </Button>
      </Stack>
    </Box>
  );
};

export default ReviewCard;
