import { GlobalSnackbar, Loading } from "@components";
import { ArchStepper, PageTitle, StickyActionBar } from "@components/client-ui";
import { Box, Button, Container, Dialog, DialogActions, DialogContent, Typography } from "@mui/material";
import { fmtVND } from "@utils/format";
import { useTranslation } from "react-i18next";
import PaymentDetails from "./components/PaymentDetails";
import PaymentQrDialog from "./components/PaymentQrDialog";
import PaymentReservationSummary from "./components/PaymentReservationSummary";
import usePayment from "./usePayment";
import { glaze } from "../../../clientTheme";

const PaymentPage = () => {
  const { t } = useTranslation("client");
  const {
    booking,
    depositAmount,
    finalTotal,
    remainingBalance,
    onPayment,
    loadingPayment,
    alert,
    closeSnackbar,
    showNotice,
    backToHome,
    qrState,
    closePaymentDialog,
    isPendingCreateQr,
    freeCancellationHours,
    checkInTime,
  } = usePayment();

  if (!booking) {
    return <Loading content={t("payment.loading.paymentInfo")} />;
  }

  return (
    <>
      <Box component="main" sx={{ bgcolor: "background.default", color: "text.primary", minHeight: "72vh", pt: { xs: 3, md: 5 }, pb: { xs: 6, md: 10 } }}>
        <Container maxWidth="lg">
          <Box sx={{ maxWidth: 520, mb: { xs: 3, md: 4 } }}>
            <ArchStepper active={3} />
          </Box>
          <PageTitle
            eyebrow={t("payment.hero.eyebrow")}
            title={t("payment.hero.titleLead")}
            emphasis={t("payment.hero.titleEmphasis")}
            description={t("payment.hero.description")}
          />

          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "minmax(0, 1fr)", md: "minmax(0, 1fr) 380px" }, gap: { xs: 2.5, md: 5 }, alignItems: "start", mt: { xs: 3, md: 5 } }}>
            <Box sx={{ order: { xs: 2, md: 1 }, minWidth: 0 }}>
              <PaymentDetails finalTotal={finalTotal} depositAmount={depositAmount} remainingBalance={remainingBalance} freeCancellationHours={freeCancellationHours} checkInTime={checkInTime} loading={loadingPayment} onPayment={onPayment} />
            </Box>
            <Box sx={{ order: { xs: 1, md: 2 }, minWidth: 0 }}>
              <PaymentReservationSummary booking={booking} finalTotal={finalTotal} />
            </Box>
          </Box>
        </Container>
      </Box>

      <StickyActionBar>
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Typography variant="caption" color="text.secondary">{t("payment.details.payToday")}</Typography>
          <Typography sx={{ fontWeight: 700, color: glaze.cobalt }} noWrap>{fmtVND(depositAmount)} VND</Typography>
        </Box>
        <Button variant="contained" onClick={onPayment} disabled={loadingPayment || finalTotal <= 0} sx={{ flex: "none" }}>
          {loadingPayment ? t("payment.loading.initializing") : t("payment.actions.payAmount", { amount: fmtVND(depositAmount) })}
        </Button>
      </StickyActionBar>

      {loadingPayment && <Loading content={t("payment.loading.initializing")} />}
      <GlobalSnackbar alert={alert} closeSnackbar={closeSnackbar} />

      <Dialog open={showNotice.open} maxWidth="xs" fullWidth>
        <DialogContent sx={{ textAlign: "center", pt: 4 }}>
          <Box aria-hidden sx={{ mx: "auto", mb: 2, width: 52, height: 62, borderRadius: "999px 999px 0 0", border: `1px solid ${glaze.cobalt}`, p: "5px", pb: 0, borderBottom: "none" }}>
            <Box sx={{ width: 1, height: 1, borderRadius: "999px 999px 0 0", bgcolor: showNotice.type === "success" ? glaze.success : glaze.error, color: glaze.bg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>
              {showNotice.type === "success" ? "✓" : "!"}
            </Box>
          </Box>
          <Typography variant="h4" component="h2">
            {t(showNotice.type === "success" ? "payment.notice.successTitle" : "payment.notice.pendingTitle")}
          </Typography>
          <Typography color="text.secondary" sx={{ mt: 1.5, lineHeight: 1.7 }}>
            {showNotice.type === "success" ? t("payment.notice.successDescription") : t("payment.notice.pendingDescription")}
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button variant="contained" fullWidth onClick={backToHome}>
            {t(showNotice.type === "success" ? "payment.actions.viewBooking" : "payment.actions.back")}
          </Button>
        </DialogActions>
      </Dialog>

      <PaymentQrDialog qrState={qrState} closePaymentDialog={closePaymentDialog} isPendingCreateQr={isPendingCreateQr} depositAmount={depositAmount} />
    </>
  );
};

export default PaymentPage;
