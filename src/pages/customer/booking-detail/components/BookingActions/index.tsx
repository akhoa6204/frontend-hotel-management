import { Button, Stack } from "@mui/material";
import { useTranslation } from "react-i18next";
import { Link as RouterLink } from "react-router-dom";
import { useBookingDetailContext } from "../../BookingDetailContext";

/** Cancel, book again and review buttons. `compact` keeps only the main action for the bottom bar. */
const BookingActions = ({ compact = false }: { compact?: boolean }) => {
  const { t } = useTranslation("client");
  const { booking, canViewInvoice, canCancel, canRebook, reviewAction, openCancelDialog, onReBook, onReview, onViewReview } = useBookingDetailContext();

  const review =
    reviewAction.type === "write" ? (
      <Button variant="contained" onClick={onReview}>{t("bookingDetail.actions.writeReview")}</Button>
    ) : reviewAction.type === "view" ? (
      <Button variant="outlined" onClick={() => onViewReview(reviewAction.reviewId)}>{t("bookingDetail.actions.viewReview")}</Button>
    ) : null;

  return (
    <Stack direction={compact ? "row" : { xs: "column", sm: "row" }} spacing={1} sx={{ width: { xs: 1, sm: "auto" }, "& .MuiButton-root": { flex: compact ? 1 : "none", width: { xs: compact ? "auto" : 1, sm: "auto" }, whiteSpace: "nowrap" } }}>
      {canViewInvoice && booking && !compact && (
        <Button variant="outlined" component={RouterLink} to={`/account/bookings/${booking.id}/invoice`}>{t("bookingDetail.actions.viewInvoice")}</Button>
      )}
      {canCancel && (
        <Button color="error" variant="outlined" onClick={openCancelDialog}>{t("bookingDetail.actions.cancelBooking")}</Button>
      )}
      {canRebook && !(compact && review) && (
        <Button variant={review ? "text" : "contained"} onClick={onReBook}>{t("bookingDetail.actions.bookAgain")}</Button>
      )}
      {review}
    </Stack>
  );
};

export default BookingActions;
