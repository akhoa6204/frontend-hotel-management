import { Eyebrow, StatusPill } from "@components/client-ui";
import { Box, Rating, Stack, Typography } from "@mui/material";
import { fmtVND } from "@utils/format";
import { useTranslation } from "react-i18next";
import { glaze, serif } from "../../../../../clientTheme";
import { useRoomDetailContext } from "../../RoomDetailContext";

/** Room name, capacity, rating and nightly price. */
const RoomHeading = () => {
  const { t } = useTranslation("client");
  const { room, reviewStats, nightlyPrice } = useRoomDetailContext();
  if (!room) return null;
  const rating = reviewStats?.avgOverall || 0;
  const discount = Number(room.discountAmount || 0);

  return (
    <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "minmax(0,1fr) auto" }, gap: { xs: 2.5, md: 6 }, alignItems: "end", pb: { xs: 3.5, md: 4.5 }, borderBottom: `1px solid ${glaze.cobalt}` }}>
      <Box>
        <Eyebrow>{t("roomDetail.room.eyebrow")}</Eyebrow>
        <Typography variant="h2" component="h1" sx={{ mt: 1.25 }}>{room.name}</Typography>
        <Stack direction="row" flexWrap="wrap" gap={1} sx={{ mt: 2 }} alignItems="center">
          <StatusPill tone="info">{t("roomDetail.room.capacity", { count: room.capacity })}</StatusPill>
          {rating > 0 && (
            <Stack direction="row" spacing={0.75} alignItems="center">
              <Rating value={rating} precision={0.1} readOnly size="small" sx={{ color: glaze.cobalt }} />
              <Typography variant="body2" color="text.secondary">
                {rating.toFixed(1)} · {t("roomDetail.reviews.count", { count: reviewStats?.totalReviews || 0 })}
              </Typography>
            </Stack>
          )}
        </Stack>
      </Box>
      <Box sx={{ textAlign: { md: "right" } }}>
        <Typography variant="body2" color="text.secondary">{t("roomDetail.price.from")}</Typography>
        {discount > 0 && (
          <Typography variant="body2" sx={{ textDecoration: "line-through", color: glaze.dashed }}>{fmtVND(room.basePrice)} ₫</Typography>
        )}
        <Typography sx={{ fontFamily: serif, fontSize: { xs: 30, md: 38 }, lineHeight: 1.1 }}>
          {fmtVND(nightlyPrice)} ₫ <Box component="span" sx={{ fontFamily: "inherit", fontSize: 15, color: "text.secondary" }}>{t("roomDetail.price.perNight")}</Box>
        </Typography>
      </Box>
    </Box>
  );
};

export default RoomHeading;
