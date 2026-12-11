import AcUnitOutlinedIcon from "@mui/icons-material/AcUnitOutlined";
import BathtubOutlinedIcon from "@mui/icons-material/BathtubOutlined";
import CheckRoundedIcon from "@mui/icons-material/CheckRounded";
import CoffeeMakerOutlinedIcon from "@mui/icons-material/CoffeeMakerOutlined";
import TvOutlinedIcon from "@mui/icons-material/TvOutlined";
import WifiOutlinedIcon from "@mui/icons-material/WifiOutlined";
import { Box, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import { glaze } from "../../../../../clientTheme";
import { useRoomDetailContext } from "../../RoomDetailContext";

const amenityIcons: Record<string, typeof WifiOutlinedIcon> = {
  WIFI: WifiOutlinedIcon,
  AIR_CONDITIONER: AcUnitOutlinedIcon,
  BATHTUB: BathtubOutlinedIcon,
  COFFEE_MACHINE: CoffeeMakerOutlinedIcon,
  TV: TvOutlinedIcon,
  SMART_TV: TvOutlinedIcon,
};
const normalizeAmenity = (label: string) => label.trim().toUpperCase().replace(/[ -]+/g, "_");

/** Description and amenity tiles. */
const RoomAbout = () => {
  const { t } = useTranslation("client");
  const { room } = useRoomDetailContext();
  if (!room) return null;
  const amenities = room.amenities ?? [];

  return (
    <Box>
      {room.description && (
        <Box component="section" aria-labelledby="about-room-heading">
          <Typography id="about-room-heading" variant="h4" component="h2">{t("roomDetail.room.about")}</Typography>
          <Typography color="text.secondary" sx={{ mt: 2, maxWidth: 720, lineHeight: 1.85 }}>{room.description}</Typography>
        </Box>
      )}
      {!!amenities.length && (
        <Box component="section" aria-labelledby="room-amenities-heading" sx={{ mt: room.description ? { xs: 5, md: 6 } : 0 }}>
          <Typography id="room-amenities-heading" variant="h4" component="h2">{t("roomDetail.room.amenities")}</Typography>
          <Box component="ul" sx={{ m: 0, mt: 2.5, p: 0, listStyle: "none", display: "grid", gridTemplateColumns: { xs: "repeat(2, minmax(0,1fr))", sm: "repeat(3, minmax(0,1fr))" }, gap: 1.25 }}>
            {amenities.map((amenity) => {
              const Icon = amenityIcons[normalizeAmenity(amenity.label)] ?? CheckRoundedIcon;
              return (
                <Box component="li" key={amenity.id} sx={{ display: "flex", alignItems: "center", gap: 1.25, minHeight: 56, px: 1.75, border: `1px solid ${glaze.line}`, borderRadius: "14px", bgcolor: glaze.card }}>
                  <Icon fontSize="small" sx={{ color: glaze.cobalt }} />
                  <Typography sx={{ fontSize: 14.5 }}>{amenity.label}</Typography>
                </Box>
              );
            })}
          </Box>
        </Box>
      )}
    </Box>
  );
};

export default RoomAbout;
