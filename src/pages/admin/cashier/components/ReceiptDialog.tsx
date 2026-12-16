import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  InputAdornment,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";
import { useTranslation } from "react-i18next";
import type { CashierBooking, CashierMethod } from "@constant/response/CashierResponse";
import BookingPicker from "./BookingPicker";

type ReceiptType = "ROOM_PAYMENT" | "DEPOSIT" | "SERVICE_PAYMENT";

export interface ReceiptInput {
  booking: CashierBooking;
  type: ReceiptType;
  amount: number;
  method: CashierMethod;
}

interface Props {
  open: boolean;
  initialQuery?: string;
  cardEnabled: boolean;
  submitting: boolean;
  onClose: () => void;
  onSubmit: (input: ReceiptInput) => void;
}

const ReceiptDialog = ({ open, initialQuery, cardEnabled, submitting, onClose, onSubmit }: Props) => {
  const { t } = useTranslation(["cashier", "common"]);
  const [booking, setBooking] = useState<CashierBooking | null>(null);
  const [type, setType] = useState<ReceiptType>("ROOM_PAYMENT");
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState<CashierMethod>("CASH");

  useEffect(() => {
    if (!open) return;
    setBooking(null);
    setType("ROOM_PAYMENT");
    setAmount("");
    setMethod("CASH");
  }, [open]);

  useEffect(() => {
    if (booking) setAmount(booking.remaining > 0 ? String(booking.remaining) : "");
  }, [booking]);

  const value = Number(amount.replace(/\D/g, ""));
  const tooMuch = booking != null && type !== "SERVICE_PAYMENT" && value > booking.remaining;
  const canSubmit = booking && value > 0 && !tooMuch && !submitting && !["DONE", "CANCELLED"].includes(booking.invoiceStatus);

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle sx={{ fontWeight: 700, color: "#163B47" }}>{t("receipt.title")}</DialogTitle>
      <DialogContent dividers>
        <Stack gap={2.25}>
          <Box>
            <Typography sx={{ fontSize: 12.5, color: "#667085", mb: 0.75 }}>{t("receipt.type")}</Typography>
            <ToggleButtonGroup exclusive size="small" value={type} onChange={(_, next: ReceiptType | null) => next && setType(next)}>
              <ToggleButton value="ROOM_PAYMENT">{t("receipt.types.ROOM_PAYMENT")}</ToggleButton>
              <ToggleButton value="DEPOSIT">{t("receipt.types.DEPOSIT")}</ToggleButton>
              <ToggleButton value="SERVICE_PAYMENT">{t("receipt.types.SERVICE_PAYMENT")}</ToggleButton>
            </ToggleButtonGroup>
          </Box>
          <BookingPicker value={booking} onChange={setBooking} initialQuery={initialQuery} />
          {booking && (
            <Typography sx={{ fontSize: 13, color: "#475467" }}>
              {t("receipt.balance", { total: booking.total.toLocaleString("vi-VN"), paid: booking.paid.toLocaleString("vi-VN"), remaining: booking.remaining.toLocaleString("vi-VN") })}
            </Typography>
          )}
          {booking && ["DONE", "CANCELLED"].includes(booking.invoiceStatus) && <Alert severity="info">{t("receipt.closedInvoice")}</Alert>}
          <TextField
            size="small"
            label={t("receipt.amount")}
            value={value ? value.toLocaleString("vi-VN") : ""}
            onChange={(e) => setAmount(e.target.value)}
            error={tooMuch}
            helperText={tooMuch ? t("receipt.tooMuch") : undefined}
            slotProps={{ input: { endAdornment: <InputAdornment position="end">₫</InputAdornment> } }}
          />
          <Box>
            <Typography sx={{ fontSize: 12.5, color: "#667085", mb: 0.75 }}>{t("receipt.method")}</Typography>
            <ToggleButtonGroup exclusive size="small" value={method} onChange={(_, next: CashierMethod | null) => next && setMethod(next)}>
              <ToggleButton value="CASH">{t("methods.CASH")}</ToggleButton>
              <ToggleButton value="TRANSFER">{t("methods.TRANSFER")}</ToggleButton>
              {cardEnabled && <ToggleButton value="CARD">{t("methods.CARD")}</ToggleButton>}
            </ToggleButtonGroup>
          </Box>
          <Typography sx={{ fontSize: 12.5, color: "#667085" }}>{t("receipt.hint")}</Typography>
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose}>{t("actions.cancel", { ns: "common" })}</Button>
        <Button variant="contained" disabled={!canSubmit} onClick={() => booking && onSubmit({ booking, type, amount: value, method })}>{t("receipt.submit")}</Button>
      </DialogActions>
    </Dialog>
  );
};

export default ReceiptDialog;
