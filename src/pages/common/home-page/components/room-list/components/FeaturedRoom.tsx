import { BgRoom } from "@assets/images";
import { ArchFrame } from "@components/client-ui";
import { Box, Button, Typography } from "@mui/material";
import { fmtVND } from "@utils/format";
import { useTranslation } from "react-i18next";
import { glaze, serif } from "../../../../../../clientTheme";
import { useHomeContext } from "../../../HomeContext";
import { roman } from "./roman";

/** The chosen room type in a large arch, with its price and a link to its page. */
const FeaturedRoom = () => {
  const { t } = useTranslation("client");
  const { selectedRoom, filteredRooms, onViewRoom } = useHomeContext();
  if (!selectedRoom) return null;
  const index = filteredRooms.findIndex((r) => r.id === selectedRoom.id);
  const image = selectedRoom.roomTypeImages?.[0];
  const price = Number(selectedRoom.basePrice) - Number(selectedRoom.discountAmount || 0);

  return (
    <Box sx={{ position: { md: "sticky" }, top: { md: 100 } }}>
      <Box sx={{ position: "relative" }}>
        <ArchFrame
          src={image?.url || BgRoom}
          alt={image?.alt || selectedRoom.name}
          ratio="4 / 5"
          sx={{ p: "10px", maxWidth: { xs: 360, md: "none" }, mx: "auto" }}
        />
        <Box
          sx={{
            position: "absolute",
            left: { xs: "calc(50% - 160px)", md: 24 },
            bottom: -28,
            width: 56,
            height: 56,
            borderRadius: "50%",
            bgcolor: glaze.bg,
            border: `1px solid ${glaze.cobalt}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: serif,
            fontStyle: "italic",
            fontSize: 18,
            color: glaze.cobalt,
          }}
        >
          {roman(index)}
        </Box>
      </Box>
      <Typography sx={{ mt: 5.5, fontFamily: serif, fontSize: { xs: 30, md: 34 }, lineHeight: 1.1 }}>{selectedRoom.name}</Typography>
      {selectedRoom.description && (
        <Typography sx={{ mt: 1, color: "text.secondary", lineHeight: 1.6, display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
          {selectedRoom.description}
        </Typography>
      )}
      <Box sx={{ mt: 2.25, pt: 2, borderTop: `1px solid ${glaze.line}`, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 1.5 }}>
        <Typography sx={{ fontSize: 14, color: "text.secondary" }}>
          {t("home.roomCard.capacity", { count: selectedRoom.capacity })}
          <br />
          {t("home.rooms.fromPrice")}{" "}
          <Box component="strong" sx={{ fontSize: 19, color: glaze.ink }}>{fmtVND(price)} ₫</Box> {t("home.roomCard.perNight")}
        </Typography>
        <Button variant="contained" onClick={() => onViewRoom(selectedRoom.id)} sx={{ flex: "none" }}>
          {t("home.rooms.viewRoom")} →
        </Button>
      </Box>
    </Box>
  );
};

export default FeaturedRoom;
