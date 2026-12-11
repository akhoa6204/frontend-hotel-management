import { Box, Button, MenuItem, TextField, Typography } from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { fmtVND } from "@utils/format";
import { useTranslation } from "react-i18next";
import { glaze, serif } from "../../../../../clientTheme";
import { useRoomDetailContext } from "../../RoomDetailContext";

/** Date and guest picker that leads to the availability check. */
const BookingCard = () => {
  const { t } = useTranslation("client");
  const { today, stayStart, stayEnd, selectedGuests, maxGuests, nightlyPrice, onChangeStayStart, onChangeStayEnd, onChangeGuests, checkAvailability } = useRoomDetailContext();

  return (
    <Box id="room-booking" sx={{ position: { md: "sticky" }, top: { md: 100 }, p: { xs: 2.5, md: 3 }, borderRadius: "22px", bgcolor: glaze.card, border: `1px solid ${glaze.cobalt}`, scrollMarginTop: 90 }}>
      <Typography variant="body2" color="text.secondary">{t("roomDetail.booking.pricePerNightFrom")}</Typography>
      <Typography sx={{ fontFamily: serif, fontSize: 32, lineHeight: 1.15 }}>{fmtVND(nightlyPrice)} ₫</Typography>
      <Box sx={{ my: 2.5, borderTop: `1px dashed ${glaze.dashed}` }} />
      <LocalizationProvider dateAdapter={AdapterDayjs}>
        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", md: "1fr" }, gap: 1.5 }}>
          <DatePicker label={t("roomDetail.booking.checkIn")} value={stayStart} minDate={today} format="DD/MM/YYYY" onChange={onChangeStayStart} slotProps={{ textField: { fullWidth: true } }} />
          <DatePicker label={t("roomDetail.booking.checkOut")} value={stayEnd} minDate={stayStart.add(1, "day")} format="DD/MM/YYYY" onChange={onChangeStayEnd} slotProps={{ textField: { fullWidth: true } }} />
          <TextField select fullWidth label={t("roomDetail.booking.guests")} value={selectedGuests} onChange={(event) => onChangeGuests(Number(event.target.value))} sx={{ gridColumn: { sm: "1 / -1", md: "auto" } }}>
            {Array.from({ length: maxGuests }, (_, index) => index + 1).map((value) => (
              <MenuItem key={value} value={value}>{t("roomDetail.booking.guestOption", { count: value })}</MenuItem>
            ))}
          </TextField>
        </Box>
      </LocalizationProvider>
      <Button fullWidth variant="contained" size="large" onClick={checkAvailability} sx={{ mt: 2.5 }}>
        {t("roomDetail.booking.checkAvailability")}
      </Button>
      <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 1.25, textAlign: "center" }}>
        {t("roomDetail.booking.confirmationNote")}
      </Typography>
    </Box>
  );
};

export default BookingCard;
