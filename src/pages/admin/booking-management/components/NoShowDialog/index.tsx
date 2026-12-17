import { Button, Dialog, DialogActions, DialogContent, DialogTitle, Typography } from "@mui/material";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { apiErrorMessage } from "@utils/apiError";
import StaffBookingService from "@services/staff/booking.service";

type Props = {
  open: boolean;
  bookingId: string;
  bookingCode: string;
  onClose: () => void;
  onDone: () => void;
  onError: (message: string) => void;
};

export default function NoShowDialog({ open, bookingId, bookingCode, onClose, onDone, onError }: Props) {
  const { t } = useTranslation("bookings");
  const qc = useQueryClient();
  const mutation = useMutation({
    mutationFn: () => StaffBookingService.markNoShow(bookingId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-bookings"] });
      qc.invalidateQueries({ queryKey: ["booking-detail", bookingId] });
      qc.invalidateQueries({ queryKey: ["invoice-detail", bookingId] });
      qc.invalidateQueries({ queryKey: ["rooms"] });
      onDone();
    },
    onError: (e) => onError(apiErrorMessage(e, t("noShow.error"))),
  });

  return (
    <Dialog open={open} onClose={mutation.isPending ? undefined : onClose} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ fontWeight: 700 }}>{t("noShow.title")}</DialogTitle>
      <DialogContent>
        <Typography sx={{ fontSize: 14 }}>{t("noShow.confirm", { code: bookingCode })}</Typography>
        <Typography sx={{ mt: 1.5, fontSize: 13, color: "#667085" }}>{t("noShow.policy")}</Typography>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} disabled={mutation.isPending}>{t("noShow.back")}</Button>
        <Button variant="contained" color="error" disabled={mutation.isPending} onClick={() => mutation.mutate()}>
          {t(mutation.isPending ? "noShow.saving" : "noShow.submit")}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
