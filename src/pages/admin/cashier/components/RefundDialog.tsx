import { useEffect, useState } from "react";
import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  InputAdornment,
  MenuItem,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";
import { useTranslation } from "react-i18next";
import type { CashierBooking } from "@constant/response/CashierResponse";
import BookingPicker from "./BookingPicker";

const REASONS = ["policy", "complaint", "overpaid"] as const;

export interface RefundInput {
  paymentId: number;
  amount: number;
  method: "CASH" | "TRANSFER";
  reason: string;
}

interface Props {
  open: boolean;
  submitting: boolean;
  onClose: () => void;
  onSubmit: (input: RefundInput, booking: CashierBooking) => void;
}

const RefundDialog = ({ open, submitting, onClose, onSubmit }: Props) => {
  const { t } = useTranslation(["cashier", "common"]);
  const [booking, setBooking] = useState<CashierBooking | null>(null);
  const [paymentId, setPaymentId] = useState<number | "">("");
  const [amount, setAmount] = useState("");
  const [reason, setReason] = useState<(typeof REASONS)[number]>("policy");
  const [method, setMethod] = useState<"CASH" | "TRANSFER">("TRANSFER");
  const [account, setAccount] = useState("");
  const [detail, setDetail] = useState("");

  useEffect(() => {
    if (!open) return;
    setBooking(null);
    setPaymentId("");
    setAmount("");
    setReason("policy");
    setMethod("TRANSFER");
    setAccount("");
    setDetail("");
  }, [open]);

  const payment = booking?.refundablePayments.find((item) => item.id === paymentId) ?? null;
  useEffect(() => {
    const first = booking?.refundablePayments[0];
    setPaymentId(first?.id ?? "");
  }, [booking]);
  useEffect(() => {
    if (payment) {
      setAmount(String(payment.refundable));
      setMethod(payment.method);
    }
  }, [payment]);

  const value = Number(amount.replace(/\D/g, ""));
  const tooMuch = payment != null && value > payment.refundable;
  const canSubmit = payment && value > 0 && !tooMuch && !submitting && (method === "CASH" || account.trim());

  const submit = () => {
    if (!payment || !booking) return;
    const parts = [t(`refund.reasons.${reason}`), detail.trim(), method === "TRANSFER" ? `${t("refund.account")}: ${account.trim()}` : null];
    onSubmit({ paymentId: payment.id, amount: value, method, reason: parts.filter(Boolean).join(" · ") }, booking);
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle sx={{ fontWeight: 700, color: "#163B47" }}>{t("refund.title")}</DialogTitle>
      <DialogContent dividers>
        <Stack gap={2.25}>
          <BookingPicker value={booking} onChange={setBooking} />
          {booking && booking.refundablePayments.length === 0 && (
            <Typography sx={{ fontSize: 13, color: "#B42318" }}>{t("refund.nothing")}</Typography>
          )}
          {booking && booking.refundablePayments.length > 0 && (
            <TextField select size="small" label={t("refund.payment")} value={paymentId} onChange={(e) => setPaymentId(Number(e.target.value))}>
              {booking.refundablePayments.map((item) => (
                <MenuItem key={item.id} value={item.id}>
                  {t("refund.paymentOption", { amount: item.amount.toLocaleString("vi-VN"), type: t(`receipt.types.${item.type}`), method: t(`methods.${item.method}`), refundable: item.refundable.toLocaleString("vi-VN") })}
                </MenuItem>
              ))}
            </TextField>
          )}
          <TextField
            size="small"
            label={t("refund.amount")}
            value={value ? value.toLocaleString("vi-VN") : ""}
            onChange={(e) => setAmount(e.target.value)}
            error={tooMuch}
            helperText={tooMuch ? t("refund.tooMuch") : undefined}
            slotProps={{ input: { endAdornment: <InputAdornment position="end">₫</InputAdornment> } }}
          />
          <Box>
            <Typography sx={{ fontSize: 12.5, color: "#667085", mb: 0.75 }}>{t("refund.reason")}</Typography>
            <Stack direction="row" gap={1} flexWrap="wrap">
              {REASONS.map((key) => (
                <Chip key={key} label={t(`refund.reasons.${key}`)} onClick={() => setReason(key)} color={reason === key ? "primary" : "default"} variant={reason === key ? "filled" : "outlined"} />
              ))}
            </Stack>
          </Box>
          <TextField size="small" label={t("refund.detail")} value={detail} onChange={(e) => setDetail(e.target.value)} />
          <Box>
            <Typography sx={{ fontSize: 12.5, color: "#667085", mb: 0.75 }}>{t("refund.via")}</Typography>
            <ToggleButtonGroup exclusive size="small" value={method} onChange={(_, next: "CASH" | "TRANSFER" | null) => next && setMethod(next)}>
              <ToggleButton value="TRANSFER">{t("methods.TRANSFER")}</ToggleButton>
              <ToggleButton value="CASH">{t("methods.CASH")}</ToggleButton>
            </ToggleButtonGroup>
          </Box>
          {method === "TRANSFER" && (
            <TextField size="small" label={t("refund.account")} placeholder={t("refund.accountPlaceholder")} value={account} onChange={(e) => setAccount(e.target.value)} />
          )}
          <Typography sx={{ fontSize: 12.5, color: "#667085" }}>{t("refund.hint")}</Typography>
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose}>{t("actions.cancel", { ns: "common" })}</Button>
        <Button variant="contained" color="error" disabled={!canSubmit} onClick={submit}>{t("refund.submit")}</Button>
      </DialogActions>
    </Dialog>
  );
};

export default RefundDialog;
