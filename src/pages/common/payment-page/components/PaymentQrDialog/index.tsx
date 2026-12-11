import type { QrState } from "@constant/internal/QrState";
import { ResponsiveSheet } from "@components/client-ui";
import { Box, Button, CircularProgress, Stack, Typography } from "@mui/material";
import { fmtVND } from "@utils/format";
import { useTranslation } from "react-i18next";
import { glaze, serif } from "../../../../../clientTheme";

interface Props {
  qrState: QrState;
  closePaymentDialog: () => void;
  isPendingCreateQr: boolean;
  depositAmount: number;
}

/** QR transfer: dialog on desktop, bottom sheet on tablet and phone. Polling in usePayment closes it on success. */
const PaymentQrDialog = ({ qrState, closePaymentDialog, isPendingCreateQr, depositAmount }: Props) => {
  const { t } = useTranslation("client");
  const ready = !isPendingCreateQr && Boolean(qrState.qrUrl);

  return (
    <ResponsiveSheet open={qrState.open} onClose={closePaymentDialog} maxWidth="xs" aria-labelledby="payment-qr-title">
      <Box sx={{ px: { xs: 2.5, sm: 3.5 }, pt: { xs: 1.5, md: 3.5 }, pb: 3 }}>
        <Typography id="payment-qr-title" variant="h4" component="h2">{t("payment.qr.title")}</Typography>
        <Typography color="text.secondary" sx={{ mt: 1, lineHeight: 1.65 }}>{t("payment.qr.instructions")}</Typography>

        <Stack alignItems="center" spacing={2} sx={{ py: 3 }}>
          {ready ? (
            <Box sx={{ width: "min(248px, 80vw)", p: "10px", border: `1px solid ${glaze.cobalt}`, borderRadius: "22px", bgcolor: glaze.white }}>
              <Box component="img" src={qrState.qrUrl} alt={t("payment.qr.alt")} sx={{ display: "block", width: 1, aspectRatio: "1", objectFit: "contain" }} />
            </Box>
          ) : (
            <Stack alignItems="center" spacing={1.5} sx={{ py: 4 }}>
              <CircularProgress size={34} />
              <Typography color="text.secondary">{t("payment.loading.creatingQr")}</Typography>
            </Stack>
          )}
        </Stack>

        {ready && (
          <>
            <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", border: `1px solid ${glaze.line}`, borderRadius: "16px", overflow: "hidden" }}>
              <Box sx={{ p: 1.75 }}>
                <Typography sx={{ fontSize: 11.5, letterSpacing: ".14em", fontWeight: 600, color: glaze.muted, textTransform: "uppercase" }}>{t("payment.qr.amountLabel")}</Typography>
                <Typography sx={{ fontFamily: serif, fontSize: 20 }}>{fmtVND(depositAmount)} VND</Typography>
              </Box>
              <Box sx={{ p: 1.75, borderLeft: `1px solid ${glaze.line}`, bgcolor: glaze.info }}>
                <Typography sx={{ fontSize: 11.5, letterSpacing: ".14em", fontWeight: 600, color: glaze.muted, textTransform: "uppercase" }}>{t("payment.qr.contentLabel")}</Typography>
                <Typography sx={{ fontFamily: serif, fontSize: 20, color: glaze.cobalt }}>DH{qrState.onlinePaymentId}</Typography>
              </Box>
            </Box>
            <Stack direction="row" spacing={1.25} alignItems="center" role="status" sx={{ mt: 2, p: 1.5, borderRadius: "14px", bgcolor: glaze.neutralBg }}>
              <CircularProgress size={16} thickness={5} />
              <Typography variant="body2" color="text.secondary">{t("payment.qr.waiting")}</Typography>
            </Stack>
          </>
        )}

        <Typography variant="body2" color="text.secondary" textAlign="center" sx={{ mt: 2, lineHeight: 1.65 }}>{t("payment.qr.noReload")}</Typography>
        <Button onClick={closePaymentDialog} variant="outlined" fullWidth sx={{ mt: 2.5 }}>{t("payment.actions.close")}</Button>
      </Box>
    </ResponsiveSheet>
  );
};

export default PaymentQrDialog;
