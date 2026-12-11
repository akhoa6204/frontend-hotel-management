import { Box, Button, Stack } from "@mui/material";
import { PageTitle, SegmentedControl, StateNotice } from "@components/client-ui";
import GlobalSnackbar from "@components/GlobalSnackbar";
import Pager from "@components/pager";
import CancelBookingDialog from "../booking-detail/components/CancelBookingDialog";
import BookingCard from "./components/BookingCard";
import BookingCardSkeleton from "./components/BookingCardSkeleton";
import NoBooking from "./components/NoBooking";
import useMyBooking, { type BookingTab } from "./useMyBooking";
import { diffNights } from "@utils/format";
import { useTranslation } from "react-i18next";

const MyBookingPage = () => {
  const { t } = useTranslation("client");
  const {
    tab,
    changeTab,
    bookings,
    page,
    totalPages,
    setPage,
    loading,
    error,
    retry,
    onSelectBooking,
    onReview,
    onViewReview,
    reviews,
    onReBook,
    cancelOpen,
    bookingToCancel,
    cancelReason,
    setCancelReason,
    openCancelDialog,
    closeCancelDialog,
    confirmCancel,
    cancelLoading,
    alert,
    closeSnackbar,
  } = useMyBooking();

  return (
    <Box sx={{ width: 1, pb: { xs: 4, md: 7 } }}>
      <PageTitle
        eyebrow={t("myBookings.hero.eyebrow")}
        title={t("myBookings.hero.title")}
        description={t("myBookings.hero.description")}
        sx={{ mb: { xs: 3, md: 4 } }}
      />

      <SegmentedControl
        ariaLabel={t("myBookings.aria.bookingCategories")}
        value={tab}
        onChange={(value: BookingTab) => changeTab(value)}
        options={[
          { value: "upcoming", label: t("myBookings.tabs.upcoming") },
          { value: "done", label: t("myBookings.tabs.done") },
          { value: "cancelled", label: t("myBookings.tabs.cancelled") },
        ]}
        sx={{ mb: { xs: 3, md: 4 }, width: { xs: "100%", sm: "auto" } }}
      />

      {loading ? (
        <Stack spacing={{ xs: 2.5, md: 3 }} aria-label={t("myBookings.aria.loadingBookings")}>
          {Array.from({ length: 3 }).map((_, index) => <BookingCardSkeleton key={index} />)}
        </Stack>
      ) : error ? (
        <StateNotice
          tone="error"
          title={t("myBookings.states.loadErrorTitle")}
          description={t("myBookings.states.loadErrorDescription")}
          action={<Button variant="outlined" onClick={() => retry()}>{t("myBookings.actions.retry")}</Button>}
        />
      ) : bookings.length === 0 ? (
        <NoBooking step={tab} />
      ) : (
        <>
          <Stack spacing={{ xs: 2.5, md: 3 }}>
            {bookings.map((booking) => {
              const review = reviews?.find((item) => item.bookingId === booking.id);
              return (
                <BookingCard
                  key={booking.id}
                  booking={booking}
                  reviewId={review?.id}
                  onCancel={tab === "upcoming" ? () => openCancelDialog(booking) : undefined}
                  onClick={() => onSelectBooking(booking.id)}
                  onReview={() => onReview(booking.id)}
                  onViewReview={review ? () => onViewReview(review.id) : undefined}
                  onReBook={() => onReBook(booking.room.roomType.id, diffNights(booking.checkInDate, booking.checkOutDate))}
                />
              );
            })}
          </Stack>

          {totalPages > 1 && (
            <Box sx={{ mt: 4, display: "flex", justifyContent: { xs: "center", sm: "flex-end" } }}>
              <Pager page={page} totalPages={totalPages} onChange={setPage} />
            </Box>
          )}
        </>
      )}

      {bookingToCancel && (
        <CancelBookingDialog
          open={cancelOpen}
          onClose={closeCancelDialog}
          onConfirm={confirmCancel}
          reason={cancelReason}
          onChangeReason={setCancelReason}
          loading={cancelLoading}
        />
      )}

      <GlobalSnackbar alert={alert} closeSnackbar={closeSnackbar} />
    </Box>
  );
};

export default MyBookingPage;
