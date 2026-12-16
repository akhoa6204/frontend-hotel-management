import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";
import { Close } from "@mui/icons-material";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import dayjs from "dayjs";
import { useTranslation } from "react-i18next";
import StaffBookingService from "@services/staff/booking.service";
import type { BookingResponse } from "@constant/response/BookingResponse";

export type ExtendPaymentChoice = "ROOM_CHARGE" | "COLLECT_NOW";

interface Props {
  open: boolean;
  booking: BookingResponse;
  onClose: () => void;
  /** Called after a successful extension with the chosen payment option. */
  onExtended: (payment: ExtendPaymentChoice) => void;
  onError: (message: string) => void;
}

const formatVnd = (value: number) => `${new Intl.NumberFormat("vi-VN").format(value)} ₫`;

const getErrorMessage = (error: unknown, fallback: string) => {
  if (typeof error !== "object" || error === null) return fallback;
  const candidate = error as { message?: string; response?: { data?: { message?: string } } };
  return candidate.response?.data?.message || candidate.message || fallback;
};

/** Small debounce so typing a date does not fire a request per keystroke. */
const useDebounced = <T,>(value: T, delay = 300) => {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
};

const optionSx = (selected: boolean, disabled: boolean) => ({
  p: 1.5,
  borderRadius: "10px",
  border: "1px solid",
  borderColor: selected ? "#1D6FC2" : "#E4E7EC",
  bgcolor: disabled ? "#F9FAFB" : selected ? "#EAF4FF" : "#FFFFFF",
  cursor: disabled ? "not-allowed" : "pointer",
  opacity: disabled ? 0.7 : 1,
  textAlign: "left" as const,
  width: "100%",
  font: "inherit",
});

export default function ExtendStayDialog({ open, booking, onClose, onExtended, onError }: Props) {
  const { t } = useTranslation(["bookings", "common"]);
  const queryClient = useQueryClient();
  const minDate = dayjs(booking.checkOutDate).add(1, "day").format("YYYY-MM-DD");
  const [checkOut, setCheckOut] = useState(minDate);
  const [roomId, setRoomId] = useState<number | null>(null);
  const [payment, setPayment] = useState<ExtendPaymentChoice>("ROOM_CHARGE");
  const debouncedCheckOut = useDebounced(checkOut);
  const validDate = dayjs(debouncedCheckOut, "YYYY-MM-DD", true).isValid() && debouncedCheckOut >= minDate;

  useEffect(() => {
    if (open) {
      setCheckOut(minDate);
      setRoomId(null);
      setPayment("ROOM_CHARGE");
    }
  }, [open, minDate]);

  const preview = useQuery({
    queryKey: ["booking-extension", booking.id, debouncedCheckOut],
    queryFn: () => StaffBookingService.previewExtension(booking.id, debouncedCheckOut),
    enabled: open && validDate,
    retry: false,
  });

  // Pick the first free room by default when the current one is taken.
  useEffect(() => {
    const data = preview.data;
    if (!data) return;
    if (data.currentRoomAvailable) setRoomId(null);
    else if (!data.alternatives.some((room) => room.id === roomId)) setRoomId(data.alternatives[0]?.id ?? null);
  }, [preview.data, roomId]);

  const extend = useMutation({
    mutationFn: () =>
      StaffBookingService.extendStay(booking.id, {
        checkOut: debouncedCheckOut,
        ...(roomId ? { roomId } : {}),
      }),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["booking-detail"] }),
        queryClient.invalidateQueries({ queryKey: ["invoice-detail"] }),
        queryClient.invalidateQueries({ queryKey: ["admin-bookings"] }),
      ]);
      onExtended(payment);
    },
    onError: (error) => onError(getErrorMessage(error, t("extend.failed"))),
  });

  const data = preview.data;
  const blocked = data ? !data.currentRoomAvailable && roomId == null : true;
  const canSubmit = validDate && checkOut === debouncedCheckOut && !!data && !blocked && !extend.isPending;
  const selectedRoomName = useMemo(
    () => data?.alternatives.find((room) => room.id === roomId)?.name ?? booking.room.name,
    [data, roomId, booking.room.name],
  );

  return (
    <Dialog open={open} onClose={extend.isPending ? undefined : onClose} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: "12px" } }}>
      <DialogTitle sx={{ pr: 6 }}>
        <Typography sx={{ fontSize: 18, fontWeight: 700 }}>
          {t("extend.title", { room: booking.room.name, guest: booking.guestName })}
        </Typography>
        <IconButton aria-label={t("actions.close", { ns: "common" })} onClick={onClose} disabled={extend.isPending} sx={{ position: "absolute", right: 12, top: 12 }}>
          <Close />
        </IconButton>
      </DialogTitle>
      <DialogContent dividers>
        <Stack spacing={2.5}>
          <Stack direction={{ xs: "column", sm: "row" }} gap={2}>
            <Box sx={{ flex: 1 }}>
              <Typography sx={{ fontSize: 12.5, color: "#667085", fontWeight: 600 }}>{t("extend.currentCheckOut")}</Typography>
              <Typography sx={{ mt: 1, fontSize: 15, fontWeight: 600 }}>
                {dayjs(booking.checkOutDate).format("DD/MM/YYYY")}
              </Typography>
            </Box>
            <Box sx={{ flex: 1 }}>
              <TextField
                fullWidth
                size="small"
                type="date"
                label={t("extend.newCheckOut")}
                value={checkOut}
                onChange={(event) => setCheckOut(event.target.value)}
                inputProps={{ min: minDate }}
                InputLabelProps={{ shrink: true }}
                helperText={data && validDate ? t("extend.extraNights", { count: data.extraNights }) : " "}
              />
            </Box>
          </Stack>

          {preview.isFetching && !data && (
            <Stack alignItems="center" py={2}><CircularProgress size={24} /></Stack>
          )}
          {preview.isError && (
            <Alert severity="error">{getErrorMessage(preview.error, t("extend.previewFailed"))}</Alert>
          )}

          {data && !data.currentRoomAvailable && (
            <>
              <Alert severity="warning">
                {t("extend.conflict", {
                  room: booking.room.name,
                  date: dayjs(data.conflict?.checkInDate).format("DD/MM"),
                  guest: data.conflict?.guestName,
                  code: data.conflict?.bookingCode,
                })}
              </Alert>
              <Box>
                <Typography sx={{ fontSize: 13, fontWeight: 600, mb: 1 }}>{t("extend.chooseRoom")}</Typography>
                <Stack spacing={1}>
                  <Box component="button" type="button" disabled sx={optionSx(false, true)}>
                    <Stack direction="row" justifyContent="space-between">
                      <Typography sx={{ fontWeight: 700 }}>{booking.room.name}</Typography>
                      <Typography sx={{ fontSize: 12.5, color: "#B42318", fontWeight: 600 }}>{t("extend.booked")}</Typography>
                    </Stack>
                  </Box>
                  {data.alternatives.map((room) => (
                    <Box
                      key={room.id}
                      component="button"
                      type="button"
                      aria-pressed={roomId === room.id}
                      onClick={() => setRoomId(room.id)}
                      sx={optionSx(roomId === room.id, false)}
                    >
                      <Stack direction="row" justifyContent="space-between">
                        <Typography sx={{ fontWeight: 700 }}>{room.name ?? `#${room.id}`}</Typography>
                        <Typography sx={{ fontSize: 12.5, color: "#246548", fontWeight: 600 }}>{t("extend.free")}</Typography>
                      </Stack>
                      <Typography sx={{ fontSize: 12.5, color: "#667085" }}>{t("extend.sameType", { type: booking.room.roomType.name })}</Typography>
                    </Box>
                  ))}
                  {data.alternatives.length === 0 && <Alert severity="error">{t("extend.noRooms")}</Alert>}
                </Stack>
                {roomId && (
                  <Typography sx={{ mt: 1, fontSize: 12.5, color: "#667085" }}>
                    {t("extend.moveNote", { from: booking.room.name, to: selectedRoomName })}
                  </Typography>
                )}
              </Box>
            </>
          )}

          {data && (
            <Box sx={{ p: 2, borderRadius: "10px", bgcolor: "#F5F8F9" }}>
              <Stack direction="row" justifyContent="space-between">
                <Typography sx={{ fontSize: 13.5 }}>
                  {t("extend.nightsLine", { count: data.extraNights, type: booking.room.roomType.name, price: formatVnd(data.unitPrice) })}
                </Typography>
                <Typography sx={{ fontSize: 13.5, fontWeight: 600 }}>{formatVnd(data.amount)}</Typography>
              </Stack>
              <Stack direction="row" justifyContent="space-between" sx={{ mt: 1, pt: 1, borderTop: "1px dashed #D0D5DD" }}>
                <Typography sx={{ fontSize: 14, fontWeight: 700 }}>{t("extend.addToInvoice")}</Typography>
                <Typography sx={{ fontSize: 14, fontWeight: 700 }}>{formatVnd(data.amount)}</Typography>
              </Stack>
            </Box>
          )}

          <Box>
            <Typography sx={{ fontSize: 13, fontWeight: 600, mb: 1 }}>{t("extend.payment")}</Typography>
            <ToggleButtonGroup
              exclusive
              fullWidth
              size="small"
              value={payment}
              onChange={(_, value: ExtendPaymentChoice | null) => value && setPayment(value)}
            >
              <ToggleButton value="ROOM_CHARGE">{t("extend.roomCharge")}</ToggleButton>
              <ToggleButton value="COLLECT_NOW">{t("extend.collectNow")}</ToggleButton>
            </ToggleButtonGroup>
          </Box>
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 1.5 }}>
        <Button onClick={onClose} disabled={extend.isPending}>{t("actions.cancel", { ns: "common" })}</Button>
        <Button variant="contained" disabled={!canSubmit} onClick={() => extend.mutate()}>
          {extend.isPending ? t("extend.submitting") : t("extend.submit", { date: dayjs(checkOut).format("DD/MM") })}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
