import { useEffect, useState } from "react";
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, Stack, TextField, Typography } from "@mui/material";
import dayjs from "dayjs";
import { useTranslation } from "react-i18next";
import type { AttendanceCorrection, AttendanceRow } from "@constant/response/AttendanceResponse";
import { shiftTime } from "../utils";

interface Props {
  row: AttendanceRow | null;
  submitting: boolean;
  onClose: () => void;
  onSubmit: (body: AttendanceCorrection) => void;
}

const toInput = (value: string | null) => (value ? dayjs(value).format("YYYY-MM-DDTHH:mm") : "");
const fromInput = (value: string) => (value ? dayjs(value).format() : null);

const CorrectDialog = ({ row, submitting, onClose, onSubmit }: Props) => {
  const { t } = useTranslation(["attendance", "common"]);
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [note, setNote] = useState("");

  useEffect(() => {
    if (!row) return;
    setCheckIn(toInput(row.checkInAt ?? row.startAt));
    setCheckOut(toInput(row.checkOutAt));
    setNote("");
  }, [row]);

  const invalidOrder = Boolean(checkIn && checkOut && checkOut <= checkIn);
  const canSave = Boolean(note.trim()) && !(checkOut && !checkIn) && !invalidOrder && !submitting;

  return (
    <Dialog open={Boolean(row)} onClose={onClose} fullWidth maxWidth="xs">
      <DialogTitle sx={{ fontWeight: 700, color: "#163B47" }}>{t("correct.title")}</DialogTitle>
      <DialogContent dividers>
        {row && (
          <Stack gap={2}>
            <Typography sx={{ fontSize: 13.5, color: "#475467" }}>
              {row.staff.fullName} · {row.shift.name} {shiftTime(row.shift.startTime)}–{shiftTime(row.shift.endTime)} · {dayjs(row.workDate).format("DD/MM")}
            </Typography>
            <TextField type="datetime-local" size="small" label={t("correct.checkIn")} value={checkIn} onChange={(e) => setCheckIn(e.target.value)} slotProps={{ inputLabel: { shrink: true } }} />
            <TextField type="datetime-local" size="small" label={t("correct.checkOut")} value={checkOut} onChange={(e) => setCheckOut(e.target.value)} error={invalidOrder} helperText={invalidOrder ? t("correct.order") : t("correct.outHint")} slotProps={{ inputLabel: { shrink: true } }} />
            <TextField size="small" label={t("correct.note")} value={note} onChange={(e) => setNote(e.target.value)} placeholder={t("correct.notePlaceholder")} multiline minRows={2} required />
          </Stack>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose}>{t("actions.cancel", { ns: "common" })}</Button>
        <Button variant="contained" disabled={!canSave} onClick={() => onSubmit({ checkInAt: fromInput(checkIn), checkOutAt: fromInput(checkOut), note: note.trim() })}>{t("correct.save")}</Button>
      </DialogActions>
    </Dialog>
  );
};

export default CorrectDialog;
