import { Box, Container, Stack } from "@mui/material";
import { GlobalSnackbar, Loading } from "@components";
import { ArchStepper, PageTitle } from "@components/client-ui";
import { useTranslation } from "react-i18next";
import ArrivalTimeCard from "./components/ArrivalTimeCard";
import BookingInfoCard from "./components/BookingInfoCard";
import CompactSummary from "./components/CompactSummary";
import MobileSubmitBar from "./components/MobileSubmitBar";
import ReservationSummary from "./components/ReservationSummary";
import ReservationSummarySkeleton from "./components/ReservationSummarySkeleton";
import RulesCard from "./components/RulesCard";
import { BookingContext } from "./BookingContext";
import useBooking from "./useBooking";

const BookingPage = () => {
  const { t } = useTranslation("client");
  const booking = useBooking();
  const { room, bookingForm, onChangeField, errors, alert, closeSnackbar, loadingRoomDetail, loadingCreateBooking, onSubmit } = booking;
  const summaryLoading = loadingRoomDetail || !room;

  return (
    <BookingContext.Provider value={booking}>
      <Box component="main" sx={{ bgcolor: "background.default", minHeight: "70vh" }}>
        <Container maxWidth="lg" sx={{ pt: { xs: 3, md: 5 }, pb: { xs: 6, md: 12 } }}>
          <Box sx={{ maxWidth: 520, mb: { xs: 3, md: 4 } }}>
            <ArchStepper active={2} />
          </Box>
          <PageTitle
            eyebrow={t("booking.hero.eyebrow")}
            title={t("booking.hero.titleLead")}
            emphasis={t("booking.hero.titleEmphasis")}
            description={t("booking.hero.description")}
          />

          <Box component="form" id="booking-form" onSubmit={onSubmit} noValidate sx={{ mt: { xs: 3, md: 5 } }}>
            <Box sx={{ display: "grid", gridTemplateColumns: { xs: "minmax(0,1fr)", md: "minmax(0,1fr) 380px" }, gap: { xs: 2.5, md: 5 }, alignItems: "start" }}>
              <Box sx={{ display: { md: "none" } }}>
                {summaryLoading ? <ReservationSummarySkeleton /> : <CompactSummary />}
              </Box>
              <Stack spacing={2.5}>
                <BookingInfoCard value={bookingForm} onChange={onChangeField} errors={errors} />
                <ArrivalTimeCard value={bookingForm.estimatedArrivalTime} onChange={onChangeField} checkInDate={bookingForm.checkInDate} />
                <RulesCard />
              </Stack>
              <Box sx={{ display: { xs: "none", md: "block" } }}>
                {summaryLoading ? <ReservationSummarySkeleton /> : <ReservationSummary />}
              </Box>
            </Box>
          </Box>
        </Container>
        <MobileSubmitBar />

        {loadingCreateBooking && <Loading content={t("booking.states.creatingBooking")} />}
        <GlobalSnackbar alert={alert} closeSnackbar={closeSnackbar} />
      </Box>
    </BookingContext.Provider>
  );
};

export default BookingPage;
