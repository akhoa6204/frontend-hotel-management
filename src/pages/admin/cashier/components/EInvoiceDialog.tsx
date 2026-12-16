import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";
import { useTranslation } from "react-i18next";
import type { CashierBooking, EInvoiceRequest } from "@constant/response/CashierResponse";
import BookingPicker from "./BookingPicker";

interface Props {
  open: boolean;
  submitting: boolean;
  onClose: () => void;
  onSubmit: (body: EInvoiceRequest) => void;
}

const EInvoiceDialog = ({ open, submitting, onClose, onSubmit }: Props) => {
  const { t } = useTranslation(["cashier", "common"]);
  const [booking, setBooking] = useState<CashierBooking | null>(null);
  const [buyerType, setBuyerType] = useState<"PERSONAL" | "COMPANY">("PERSONAL");
  const [form, setForm] = useState({ buyerName: "", taxCode: "", address: "", email: "" });

  useEffect(() => {
    if (!open) return;
    setBooking(null);
    setBuyerType("PERSONAL");
    setForm({ buyerName: "", taxCode: "", address: "", email: "" });
  }, [open]);

  const set = (key: keyof typeof form, value: string) => setForm((prev) => ({ ...prev, [key]: value }));
  const taxDigits = form.taxCode.replace(/\D/g, "");
  const companyOk = buyerType === "PERSONAL" || ((taxDigits.length === 10 || taxDigits.length === 13) && form.buyerName.trim() && form.address.trim());
  const canSubmit = booking && !booking.eInvoiceNumber && companyOk && !submitting;

  const submit = () => {
    if (!booking) return;
    onSubmit({
      invoiceId: booking.invoiceId,
      buyerType,
      buyerName: buyerType === "COMPANY" ? form.buyerName.trim() : form.buyerName.trim() || booking.guestName,
      taxCode: buyerType === "COMPANY" ? taxDigits : null,
      address: form.address.trim() || null,
      email: form.email.trim() || null,
    });
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle sx={{ fontWeight: 700, color: "#163B47" }}>{t("eInvoice.title")}</DialogTitle>
      <DialogContent dividers>
        <Stack gap={2.25}>
          <BookingPicker value={booking} onChange={setBooking} />
          {booking && (
            <Typography sx={{ fontSize: 13, color: "#475467" }}>
              {[booking.invoiceCode, booking.bookingCode, booking.guestName, `${booking.total.toLocaleString("vi-VN")} ₫`].join(" · ")}
            </Typography>
          )}
          {booking?.eInvoiceNumber && <Alert severity="info">{t("eInvoice.already", { number: booking.eInvoiceNumber })}</Alert>}
          <Box>
            <Typography sx={{ fontSize: 12.5, color: "#667085", mb: 0.75 }}>{t("eInvoice.buyerType")}</Typography>
            <ToggleButtonGroup exclusive size="small" value={buyerType} onChange={(_, next: "PERSONAL" | "COMPANY" | null) => next && setBuyerType(next)}>
              <ToggleButton value="PERSONAL">{t("eInvoice.PERSONAL")}</ToggleButton>
              <ToggleButton value="COMPANY">{t("eInvoice.COMPANY")}</ToggleButton>
            </ToggleButtonGroup>
          </Box>
          {buyerType === "COMPANY" && (
            <TextField size="small" label={t("eInvoice.taxCode")} value={form.taxCode} onChange={(e) => set("taxCode", e.target.value)} helperText={t("eInvoice.taxCodeHint")} />
          )}
          <TextField size="small" label={buyerType === "COMPANY" ? t("eInvoice.companyName") : t("eInvoice.buyerName")} value={form.buyerName} onChange={(e) => set("buyerName", e.target.value)} placeholder={buyerType === "PERSONAL" ? booking?.guestName : undefined} />
          <TextField size="small" label={t("eInvoice.address")} value={form.address} onChange={(e) => set("address", e.target.value)} />
          <TextField size="small" label={t("eInvoice.email")} value={form.email} onChange={(e) => set("email", e.target.value)} type="email" />
          <Typography sx={{ fontSize: 12.5, color: "#667085" }}>{t("eInvoice.hint")}</Typography>
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose}>{t("actions.cancel", { ns: "common" })}</Button>
        <Button variant="contained" disabled={!canSubmit} onClick={submit}>{t("eInvoice.submit")}</Button>
      </DialogActions>
    </Dialog>
  );
};

export default EInvoiceDialog;
