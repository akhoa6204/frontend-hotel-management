import AccessTimeRounded from "@mui/icons-material/AccessTimeRounded";
import EmailOutlined from "@mui/icons-material/EmailOutlined";
import PersonOutlineRounded from "@mui/icons-material/PersonOutlineRounded";
import PhoneOutlined from "@mui/icons-material/PhoneOutlined";
import type { BookingResponse } from "@constant/response/BookingResponse";
import { Box, Stack, Typography } from "@mui/material";
import { formatTime } from "@utils/format";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { glaze } from "../../../../../clientTheme";

interface Props { booking: BookingResponse }

const Detail = ({ icon, label, value }: { icon: ReactNode; label: string; value: string }) => (
  <Stack direction="row" spacing={1.5} alignItems="flex-start">
    <Box sx={{ color: glaze.cobalt, mt: .1 }}>{icon}</Box>
    <Box>
      <Typography sx={{ fontSize: 11.5, fontWeight: 600, color: glaze.muted, textTransform: "uppercase", letterSpacing: ".14em" }}>{label}</Typography>
      <Typography mt={.4} sx={{ overflowWrap: "anywhere" }}>{value}</Typography>
    </Box>
  </Stack>
);

const BookingInformation = ({ booking }: Props) => {
  const { t } = useTranslation("client");
  const arrivalTime = formatTime(booking.estimatedArrivalTime);
  return (
    <Box component="section" sx={{ minWidth: 0, height: 1, p: { xs: 2.5, sm: 3 }, border: `1px solid ${glaze.line}`, borderRadius: "22px", bgcolor: glaze.card }}>
      <Typography variant="h5" component="h2" sx={{ mb: 0.75 }}>{t("bookingDetail.information.title")}</Typography>
      <Typography color="text.secondary" sx={{ mb: 2.5, fontSize: 15 }}>{t("bookingDetail.information.description")}</Typography>
      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: { xs: 2.5, sm: 3.5 }, pt: 2.5, borderTop: `1px dashed ${glaze.dashed}` }}>
        <Detail icon={<PersonOutlineRounded fontSize="small" />} label={t("bookingDetail.information.guest")} value={booking.guestName} />
        <Detail icon={<PhoneOutlined fontSize="small" />} label={t("bookingDetail.information.phone")} value={booking.guestPhone} />
        <Detail icon={<EmailOutlined fontSize="small" />} label={t("bookingDetail.information.email")} value={booking.guestEmail} />
        {arrivalTime && <Detail icon={<AccessTimeRounded fontSize="small" />} label={t("bookingDetail.information.arrivalTime")} value={arrivalTime} />}
      </Box>
    </Box>
  );
};

export default BookingInformation;
