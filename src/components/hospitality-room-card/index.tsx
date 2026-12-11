import { BgRoom } from "@assets/images";
import type { RoomTypeResponse } from "@constant/response/RoomTypeResponse";
import { ArchFrame } from "@components/client-ui";
import { Box, Button, Typography } from "@mui/material";
import { fmtVND } from "@utils/format";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { glaze, serif } from "../../clientTheme";

interface Props { room: RoomTypeResponse; onBooking?: (room: RoomTypeResponse) => void; translationPrefix?: "home.roomCard" | "roomDetail.relatedRoomCard"; }

/** Room type card with an arch photo, used for related rooms. */
const HospitalityRoomCard = ({ room, onBooking, translationPrefix = "home.roomCard" }: Props) => {
  const { t } = useTranslation("client");
  const navigate = useNavigate();
  const image = room.roomTypeImages?.[0];
  const price = Number(room.basePrice) - Number(room.discountAmount || 0);

  return (
    <Box
      role="group"
      onClick={() => navigate(`/room-detail/${room.id}`)}
      sx={{ cursor: "pointer", "&:hover img": { transform: "scale(1.03)" }, "& img": { transition: "transform .5s ease" } }}
    >
      <ArchFrame src={image?.url || BgRoom} alt={image?.alt || room.name} ratio="4 / 5" sx={{ p: "8px" }} />
      <Box sx={{ pt: 2, borderTop: `1px solid ${glaze.cobalt}`, display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 2 }}>
        <Box sx={{ minWidth: 0 }}>
          <Typography component="h3" sx={{ fontFamily: serif, fontSize: 24, lineHeight: 1.2 }}>{room.name}</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>{t(`${translationPrefix}.capacity`, { count: room.capacity })}</Typography>
        </Box>
        <Box sx={{ textAlign: "right", flex: "none" }}>
          <Typography sx={{ fontWeight: 700, color: glaze.ink, whiteSpace: "nowrap" }}>{fmtVND(price)} ₫</Typography>
          <Typography variant="caption" color="text.secondary">{t(`${translationPrefix}.perNight`)}</Typography>
        </Box>
      </Box>
      <Button
        variant="outlined"
        fullWidth
        onClick={(event) => { event.stopPropagation(); onBooking?.(room); }}
        sx={{ mt: 2 }}
      >
        {t(`${translationPrefix}.bookRoom`)} →
      </Button>
    </Box>
  );
};
export default HospitalityRoomCard;
