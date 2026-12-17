import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import { Box, Button, Stack, Typography } from "@mui/material";
import { Eyebrow } from "@components/client-ui";
import { fmtVND } from "@utils/format";
import { useTranslation } from "react-i18next";
import { glaze, serif } from "../../../../../clientTheme";

interface Props {
  finalTotal: number;
  depositAmount: number;
  remainingBalance: number;
  freeCancellationHours: number;
  checkInTime: string;
  loading: boolean;
  onPayment: () => void;
}

const card = { p: { xs: 2.5, sm: 3.5 }, border: `1px solid ${glaze.line}`, borderRadius: "22px", bgcolor: glaze.card } as const;

/** Deposit due today, payment breakdown and deposit terms. */
const PaymentDetails = ({ finalTotal, depositAmount, remainingBalance, freeCancellationHours, checkInTime, loading, onPayment }: Props) => {
  const { t } = useTranslation("client");
  const row = (label: string, value: string, strong = false) => (
    <Stack direction="row" justifyContent="space-between" spacing={2} sx={{ py: 1.25, borderBottom: `1px solid ${glaze.lineSoft}`, "&:last-of-type": { borderBottom: "none" } }}>
      <Typography color="text.secondary">{label}</Typography>
      <Typography sx={{ fontWeight: strong ? 700 : 600, color: strong ? glaze.cobalt : glaze.ink, whiteSpace: "nowrap" }}>{value}</Typography>
    </Stack>
  );

  return (
    <Stack component="section" aria-labelledby="payment-today-title" spacing={2.5}>
      <Box sx={{ ...card, borderColor: glaze.cobalt, position: "relative", overflow: "hidden" }}>
        <Eyebrow>{t("payment.details.eyebrow")}</Eyebrow>
        <Typography id="payment-today-title" component="h2" sx={{ mt: 1, fontFamily: serif, fontWeight: 300, fontSize: { xs: 44, sm: 56 }, lineHeight: 1.05, color: glaze.cobalt }}>
          {fmtVND(depositAmount)} <Box component="span" sx={{ fontSize: "0.45em", fontFamily: "inherit", color: glaze.ink }}>VND</Box>
        </Typography>
        <Typography color="text.secondary" sx={{ mt: 1 }}>{t("payment.details.depositForBooking")}</Typography>

        <Typography component="h3" sx={{ mt: 3, fontSize: 12, letterSpacing: ".16em", fontWeight: 600, color: glaze.muted, textTransform: "uppercase" }}>
          {t("payment.details.summaryTitle")}
        </Typography>
        <Box sx={{ mt: 1 }}>
          {row(t("payment.details.totalStay"), `${fmtVND(finalTotal)} VND`)}
          {row(t("payment.details.payToday"), `${fmtVND(depositAmount)} VND`, true)}
          {row(t("payment.details.remaining"), `${fmtVND(remainingBalance)} VND`)}
        </Box>

        <Box sx={{ display: { xs: "none", md: "block" } }}>
          <Button variant="contained" size="large" onClick={onPayment} disabled={loading || finalTotal <= 0} endIcon={<ArrowForwardRoundedIcon />} sx={{ mt: 3 }}>
            {loading ? t("payment.loading.initializing") : t("payment.actions.payAmount", { amount: fmtVND(depositAmount) })}
          </Button>
          <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 1.5, maxWidth: 520, lineHeight: 1.6 }}>
            {t("payment.details.qrUpdateNote")}
          </Typography>
        </Box>
      </Box>

      <Box component="section" aria-labelledby="deposit-policy-title" sx={card}>
        <Typography id="deposit-policy-title" variant="h5" component="h3">{t("payment.details.depositTerms")}</Typography>
        <Typography color="text.secondary" sx={{ mt: 1.25, lineHeight: 1.75 }}>
          {t("payment.details.depositDescription", { amount: fmtVND(depositAmount) })}
        </Typography>
        <Box component="ul" sx={{ m: 0, mt: 2, p: 0, listStyle: "none", display: "grid", gap: 1 }}>
          {[t("payment.details.cancelWindow", { hours: freeCancellationHours, time: checkInTime }), t("payment.details.refundPolicy"), t("payment.details.noShowPolicy", { amount: fmtVND(depositAmount) })].map((text) => (
            <Box component="li" key={text} sx={{ display: "flex", gap: 1.25, alignItems: "flex-start" }}>
              <Box aria-hidden sx={{ flex: "none", mt: "7px", width: 8, height: 10, borderRadius: "999px 999px 0 0", bgcolor: glaze.cobalt }} />
              <Typography variant="body2" sx={{ lineHeight: 1.7, color: "text.secondary" }}>{text}</Typography>
            </Box>
          ))}
        </Box>
      </Box>
    </Stack>
  );
};

export default PaymentDetails;
