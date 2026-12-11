import { StickyActionBar } from "@components/client-ui";
import { Box, Button, Typography } from "@mui/material";
import { fmtVND } from "@utils/format";
import { useTranslation } from "react-i18next";
import { serif } from "../../../../../clientTheme";
import { useRoomDetailContext } from "../../RoomDetailContext";

/** Price and the availability check pinned to the bottom on tablet and phone. */
const MobileBookingBar = () => {
  const { t } = useTranslation("client");
  const { room, nightlyPrice, checkAvailability } = useRoomDetailContext();
  if (!room) return null;
  return (
    <StickyActionBar>
      <Box sx={{ minWidth: 0, flex: 1 }}>
        <Typography variant="caption" color="text.secondary">{t("roomDetail.booking.pricePerNightFrom")}</Typography>
        <Typography sx={{ fontFamily: serif, fontSize: 22, lineHeight: 1.2 }} noWrap>{fmtVND(nightlyPrice)} ₫</Typography>
      </Box>
      <Button variant="contained" onClick={checkAvailability} sx={{ flex: "none" }}>
        {t("roomDetail.booking.checkAvailability")}
      </Button>
    </StickyActionBar>
  );
};
export default MobileBookingBar;
