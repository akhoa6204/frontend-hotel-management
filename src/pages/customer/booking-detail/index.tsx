import ArrowBackRounded from "@mui/icons-material/ArrowBackRounded";
import { Box, Button, CircularProgress, Stack, Typography } from "@mui/material";
import { GlobalSnackbar } from "@components";
import { StateNotice, StatusPill, StickyActionBar, bookingStatusTone } from "@components/client-ui";
import { useTranslation } from "react-i18next";
import BookingActions from "./components/BookingActions";
import BookingInformation from "./components/BookingInformation";
import BookingRoomAndPrice from "./components/BookingRoomAndPrice";
import BookingStayOverview from "./components/BookingStayOverview";
import CancelBookingDialog from "./components/CancelBookingDialog";
import GuestRequests from "./components/GuestRequests";
import { BookingDetailContext } from "./BookingDetailContext";
import useBookingDetail from "./useBookingDetail";
import { glaze } from "../../../clientTheme";

const BookingDetailPage = () => {
  const { t } = useTranslation("client");
  const detail = useBookingDetail();
  const { booking, loadingBooking, bookingError, onBack, alert, closeSnackbar, hasActions, confirmCancel, cancelling, cancelOpen, cancelReason, setCancelReason, closeCancelDialog } = detail;

  if (loadingBooking) {
    return (
      <Stack minHeight={420} alignItems="center" justifyContent="center" spacing={2}>
        <CircularProgress size={28} thickness={3} />
        <Typography color="text.secondary">{t("bookingDetail.states.loading")}</Typography>
      </Stack>
    );
  }

  if (bookingError || !booking) {
    return (
      <StateNotice
        tone="error"
        title={t("bookingDetail.states.loadErrorTitle")}
        description={t("bookingDetail.states.loadErrorDescription")}
        action={<Button variant="outlined" onClick={onBack} startIcon={<ArrowBackRounded />}>{t("bookingDetail.actions.backToBookings")}</Button>}
      />
    );
  }

  return (
    <BookingDetailContext.Provider value={detail}>
      <Box sx={{ width: 1, pb: { xs: 4, md: 6 } }}>
        <Button onClick={onBack} startIcon={<ArrowBackRounded />} variant="text" sx={{ px: 0, mb: { xs: 1.5, md: 2.5 } }}>
          {t("bookingDetail.actions.myBookings")}
        </Button>

        <Box component="header" sx={{ mb: { xs: 2.5, md: 3 }, display: "flex", flexDirection: { xs: "column", sm: "row" }, justifyContent: "space-between", alignItems: { sm: "flex-end" }, gap: 1.5 }}>
          <Box>
            <Typography variant="overline" component="p" sx={{ color: glaze.cobalt }}>{t("bookingDetail.hero.eyebrow")}</Typography>
            <Typography variant="h2" component="h1">{booking.room.roomType.name}</Typography>
            <Typography color="text.secondary" sx={{ mt: 0.75, fontSize: 14 }}>{t("bookingDetail.hero.bookingCode", { code: booking.bookingCode })}</Typography>
          </Box>
          <Box role="status"><StatusPill tone={bookingStatusTone[booking.status]} sx={{ fontSize: 13.5, px: 1.75, py: 0.6 }}>{t(`bookingDetail.status.${booking.status}`)}</StatusPill></Box>
        </Box>

        <BookingStayOverview booking={booking} />

        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "minmax(0, 1.4fr) minmax(300px, 1fr)" }, gap: 2.5, mt: 2.5, alignItems: "stretch" }}>
          <BookingInformation booking={booking} />
          <BookingRoomAndPrice booking={booking} />
        </Box>

        {booking.status === "CHECKED_IN" && <GuestRequests bookingId={booking.id} />}

        <Box component="section" sx={{ mt: 2.5, p: { xs: 2.5, sm: 3 }, border: `1px solid ${glaze.line}`, borderRadius: "22px" }}>
          <Typography variant="h5" component="h2" sx={{ mb: 1 }}>{t("bookingDetail.policies.title")}</Typography>
          <Typography color="text.secondary" sx={{ maxWidth: 760, lineHeight: 1.7 }}>
            {booking.refundable ? t("bookingDetail.policies.refundable") : t("bookingDetail.policies.nonRefundable")}
          </Typography>
        </Box>

        {hasActions && (
          <Stack component="section" direction={{ xs: "column", sm: "row" }} justifyContent="space-between" alignItems={{ sm: "center" }} spacing={2} sx={{ mt: 3, pt: 2.5, borderTop: `1px solid ${glaze.cobalt}`, display: { xs: "none", md: "flex" } }}>
            <Box>
              <Typography fontWeight={650}>{t("bookingDetail.management.title")}</Typography>
              <Typography variant="body2" color="text.secondary" mt={0.2}>{t("bookingDetail.management.description")}</Typography>
            </Box>
            <BookingActions />
          </Stack>
        )}

        {hasActions && (
          <StickyActionBar>
            <BookingActions compact />
          </StickyActionBar>
        )}

        <GlobalSnackbar alert={alert} closeSnackbar={closeSnackbar} />
        <CancelBookingDialog open={cancelOpen} onClose={closeCancelDialog} onConfirm={confirmCancel} reason={cancelReason} onChangeReason={setCancelReason} loading={cancelling} />
      </Box>
    </BookingDetailContext.Provider>
  );
};

export default BookingDetailPage;
