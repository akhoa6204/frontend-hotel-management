import { useState } from "react";
import { BgRoom } from "@assets/images";
import type { RoomTypeResponse } from "@constant/response/RoomTypeResponse";
import { ArchFrame, StatusPill } from "@components/client-ui";
import { Box, Button, ButtonBase, Stack, Typography } from "@mui/material";
import { fmtVND } from "@utils/format";
import { useTranslation } from "react-i18next";
import { glaze, serif } from "../../../../../clientTheme";

interface Props {
  room: RoomTypeResponse;
  onViewRoom: (roomId: number) => void;
  onBooking: (roomId: number) => void;
}

const inappropriateImagePattern = /(meme|joke|giphy|tenor|\.gif(?:\?|$))/i;

const SearchRoomResult = ({ room, onViewRoom, onBooking }: Props) => {
  const { t } = useTranslation("client");
  const [imageFailed, setImageFailed] = useState(false);
  const suitableImage = room.roomTypeImages?.find(
    (image) => image.url && !inappropriateImagePattern.test(`${image.url} ${image.alt ?? ""}`),
  );
  const displayPrice = Number(room.basePrice) - Number(room.discountAmount || 0);
  const soldOut = room.isAvailable === false;
  const canBook = !soldOut && Boolean(room.roomId);

  return (
    <Box
      component="article"
      sx={{
        display: "grid",
        gridTemplateColumns: { xs: "112px minmax(0,1fr)", sm: "200px minmax(0,1fr)", md: "240px minmax(0,1fr) 220px" },
        gap: { xs: 2, sm: 3.5 },
        alignItems: "stretch",
        p: { xs: 2, sm: 3 },
        border: `1px solid ${soldOut ? glaze.line : glaze.lineCool}`,
        borderRadius: "22px",
        bgcolor: glaze.card,
        opacity: soldOut ? 0.82 : 1,
        transition: "border-color .2s",
        "&:hover": { borderColor: glaze.cobalt },
      }}
    >
      <ButtonBase
        onClick={() => onViewRoom(room.id)}
        aria-label={t("search.roomCard.viewDetailsFor", { room: room.name })}
        sx={{ display: "block", width: "100%", alignSelf: "start", borderRadius: "999px 999px 0 0" }}
      >
        <ArchFrame src={imageFailed || !suitableImage ? BgRoom : suitableImage.url} alt={suitableImage?.alt || room.name} ratio="4 / 5" onImageError={() => setImageFailed(true)} sx={{ p: { xs: "5px", sm: "8px" } }} />
      </ButtonBase>

      <Stack sx={{ minWidth: 0, justifyContent: "center" }}>
        <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
          <Typography variant="overline" sx={{ color: glaze.cobalt }}>{t("search.roomCard.eyebrow")}</Typography>
          {soldOut && <StatusPill tone="neutral">{t("search.roomCard.soldOut")}</StatusPill>}
        </Stack>
        <Typography component="h3" sx={{ mt: 0.5, fontFamily: serif, fontSize: { xs: 23, sm: 28, md: 32 }, lineHeight: 1.15 }}>
          {room.name}
        </Typography>
        <Typography sx={{ mt: 0.75, fontSize: 14, color: "text.secondary" }}>
          {t("search.roomCard.capacity", { count: room.capacity })}
        </Typography>
        {room.description && (
          <Typography color="text.secondary" sx={{ mt: 1.5, lineHeight: 1.7, fontSize: { xs: 14, sm: 16 }, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
            {room.description}
          </Typography>
        )}
        {!!room.amenities?.length && (
          <Stack direction="row" flexWrap="wrap" gap={1} sx={{ mt: 2 }}>
            {room.amenities.slice(0, 4).map((amenity) => (
              <StatusPill key={amenity.id} tone="info">{amenity.label}</StatusPill>
            ))}
          </Stack>
        )}
      </Stack>

      <Stack
        justifyContent="space-between"
        sx={{
          gridColumn: { xs: "1 / -1", md: "auto" },
          pt: { xs: 2, md: 0 },
          pl: { md: 3 },
          borderTop: { xs: `1px dashed ${glaze.dashed}`, md: "none" },
          borderLeft: { md: `1px dashed ${glaze.dashed}` },
          flexDirection: { xs: "column", sm: "row", md: "column" },
          alignItems: { sm: "center", md: "stretch" },
          gap: 2,
        }}
      >
        <Box sx={{ textAlign: { md: "right" } }}>
          <Typography variant="caption" color="text.secondary">{t("search.roomCard.pricePerNight")}</Typography>
          {!!room.discountAmount && (
            <Typography variant="body2" sx={{ color: glaze.dashed, textDecoration: "line-through" }}>
              {fmtVND(room.basePrice)} ₫
            </Typography>
          )}
          <Typography sx={{ fontFamily: serif, fontSize: { xs: 28, md: 30 }, color: glaze.ink, whiteSpace: "nowrap", lineHeight: 1.2 }}>
            {fmtVND(displayPrice)} ₫
          </Typography>
          {!!room.discountAmount && (
            <StatusPill tone="success" sx={{ mt: 0.5 }}>{t("search.roomCard.discount", { amount: `${fmtVND(room.discountAmount)} ₫` })}</StatusPill>
          )}
        </Box>
        <Stack direction={{ xs: "column", sm: "row", md: "column" }} spacing={1} sx={{ width: { xs: "100%", sm: "auto", md: "100%" } }}>
          <Button variant="contained" disabled={!canBook} onClick={() => room.roomId && onBooking(room.roomId)}>
            {soldOut ? t("search.roomCard.soldOut") : t("search.roomCard.selectRoom")}
          </Button>
          <Button variant="outlined" onClick={() => onViewRoom(room.id)}>
            {t("search.roomCard.viewDetails")}
          </Button>
        </Stack>
      </Stack>
    </Box>
  );
};

export default SearchRoomResult;
