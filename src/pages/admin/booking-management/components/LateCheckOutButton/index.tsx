import { Button, Tooltip } from "@mui/material";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import dayjs from "dayjs";
import { useTranslation } from "react-i18next";
import { apiErrorMessage } from "@utils/apiError";
import StaffBookingService from "@services/staff/booking.service";
import { fmtVND } from "@utils/format";

type Props = {
  bookingId: string;
  onApplied: () => void;
  onError: (message: string) => void;
};

/** Shows the late check-out fee from the booking policy and adds it to the invoice. */
export default function LateCheckOutButton({ bookingId, onApplied, onError }: Props) {
  const { t } = useTranslation("bookings");
  const qc = useQueryClient();
  const preview = useQuery({
    queryKey: ["late-checkout", bookingId],
    queryFn: () => StaffBookingService.previewLateCheckOut(bookingId),
    refetchInterval: 60_000,
  });
  const apply = useMutation({
    mutationFn: () => StaffBookingService.applyLateCheckOutFee(bookingId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["late-checkout", bookingId] });
      qc.invalidateQueries({ queryKey: ["invoice-detail", bookingId] });
      qc.invalidateQueries({ queryKey: ["booking-detail", bookingId] });
      onApplied();
    },
    onError: (e) => onError(apiErrorMessage(e, t("lateCheckOut.error"))),
  });

  const data = preview.data;
  if (!data || data.tier === "NONE" || data.amount <= 0) return null;
  const alreadyApplied = data.appliedItemId != null && data.appliedAmount === data.amount;
  const hint = data.tier === "FULL_NIGHT"
    ? t("lateCheckOut.fullNightHint", { time: dayjs(data.fullNightAt).format("HH:mm") })
    : t("lateCheckOut.partialHint", { percent: data.percent, time: dayjs(data.checkOutAt).format("HH:mm") });

  return (
    <Tooltip title={hint}>
      <span>
        <Button
          size="small"
          variant="outlined"
          color="warning"
          disabled={alreadyApplied || apply.isPending}
          onClick={() => apply.mutate()}
          sx={{ borderRadius: 1.5, py: 1, px: 2 }}
        >
          {alreadyApplied
            ? t("lateCheckOut.applied", { amount: fmtVND(data.amount) })
            : t("lateCheckOut.apply", { amount: fmtVND(data.amount) })}
        </Button>
      </span>
    </Tooltip>
  );
}
