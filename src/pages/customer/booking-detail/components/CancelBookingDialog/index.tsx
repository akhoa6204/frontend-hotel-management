import { ResponsiveSheet } from "@components/client-ui";
import { Box, Button, CircularProgress, Stack, TextField, Typography } from "@mui/material";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { glaze } from "../../../../../clientTheme";

interface Props {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  reason: string;
  onChangeReason: (value: string) => void;
  loading: boolean;
}

/** Asks for a reason before cancelling. Dialog on desktop, bottom sheet on tablet and phone. */
const CancelBookingDialog = ({ open, onClose, onConfirm, reason, onChangeReason, loading }: Props) => {
  const { t } = useTranslation("client");
  const [reasonError, setReasonError] = useState(false);

  useEffect(() => {
    if (!open) setReasonError(false);
  }, [open]);

  const handleReasonChange = (value: string) => {
    if (value.trim()) setReasonError(false);
    onChangeReason(value);
  };

  const handleConfirm = () => {
    if (!reason.trim()) {
      setReasonError(true);
      return;
    }
    onConfirm();
  };

  return (
    <ResponsiveSheet open={open} onClose={loading ? () => undefined : onClose} aria-labelledby="cancel-booking-dialog-title">
      <Box sx={{ px: { xs: 2.5, sm: 3.5 }, pt: { xs: 1.5, md: 3.5 }, pb: 3 }}>
        <Typography id="cancel-booking-dialog-title" variant="h4" component="h2">{t("bookingDetail.cancelDialog.title")}</Typography>
        <Box sx={{ mt: 2, p: 1.75, borderRadius: "14px", bgcolor: glaze.errorBg, border: `1px solid #EDCFCA` }}>
          <Typography sx={{ fontWeight: 600, color: glaze.error }}>{t("bookingDetail.cancelDialog.confirmation")}</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, lineHeight: 1.65 }}>{t("bookingDetail.cancelDialog.description")}</Typography>
        </Box>

        <Stack spacing={0.75} sx={{ mt: 2.5 }}>
          <Typography component="label" htmlFor="cancel-booking-reason" variant="body2" fontWeight={600}>
            {t("bookingDetail.cancelDialog.reasonLabel")} <Box component="span" sx={{ color: glaze.error }} aria-hidden>*</Box>
          </Typography>
          <TextField
            id="cancel-booking-reason"
            multiline
            rows={3}
            fullWidth
            required
            error={reasonError}
            helperText={reasonError ? t("bookingDetail.cancelDialog.reasonRequired") : " "}
            placeholder={t("bookingDetail.cancelDialog.reasonPlaceholder")}
            value={reason}
            onChange={(event) => handleReasonChange(event.target.value)}
            disabled={loading}
          />
        </Stack>

        <Stack direction={{ xs: "column-reverse", sm: "row" }} spacing={1.25} justifyContent="flex-end" sx={{ mt: 1, "& .MuiButton-root": { width: { xs: 1, sm: "auto" } } }}>
          <Button color="error" variant="outlined" onClick={handleConfirm} disabled={loading} startIcon={loading ? <CircularProgress size={16} color="inherit" /> : undefined}>
            {loading ? t("bookingDetail.cancelDialog.cancelling") : t("bookingDetail.cancelDialog.confirmCancel")}
          </Button>
          <Button variant="contained" onClick={onClose} disabled={loading}>{t("bookingDetail.cancelDialog.keepBooking")}</Button>
        </Stack>
      </Box>
    </ResponsiveSheet>
  );
};

export default CancelBookingDialog;
