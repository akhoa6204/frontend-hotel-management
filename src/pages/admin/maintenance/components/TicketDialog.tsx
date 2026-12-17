import { useEffect, useState } from "react";
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import dayjs from "dayjs";
import { useTranslation } from "react-i18next";
import type {
  MaintenancePriority,
  MaintenanceStatus,
  MaintenanceTicket,
  MaintenanceUpdateRequest,
} from "@constant/response/MaintenanceResponse";
import { AddPhotosButton, PhotoGrid } from "./PhotoPicker";
import { MAX_PHOTOS_PER_TICKET } from "./photoRules";

interface Props {
  ticket: MaintenanceTicket | null;
  submitting: boolean;
  onClose: () => void;
  onSubmit: (id: number, body: MaintenanceUpdateRequest) => void;
  onReopenRoom: (ticket: MaintenanceTicket) => void;
  photoBusy: boolean;
  onAddPhotos: (id: number, files: File[]) => void;
  onRemovePhoto: (id: number, photoId: number) => void;
}

const STATUSES: MaintenanceStatus[] = ["OPEN", "IN_PROGRESS", "WAITING_PARTS", "DONE", "CANCELLED"];
const PRIORITIES: MaintenancePriority[] = ["LOW", "MEDIUM", "HIGH"];

/** View and update one ticket. A room-blocking ticket is closed with "Reopen room" instead of DONE. */
export default function TicketDialog({ ticket, submitting, onClose, onSubmit, onReopenRoom, photoBusy, onAddPhotos, onRemovePhoto }: Props) {
  const { t } = useTranslation(["maintenance", "common"]);
  const [status, setStatus] = useState<MaintenanceStatus>("OPEN");
  const [priority, setPriority] = useState<MaintenancePriority>("MEDIUM");
  const [vendor, setVendor] = useState("");
  const [note, setNote] = useState("");
  const [expected, setExpected] = useState("");
  const [photoError, setPhotoError] = useState("");

  useEffect(() => {
    if (!ticket) return;
    setStatus(ticket.status);
    setPriority(ticket.priority);
    setVendor(ticket.vendor ?? "");
    setNote(ticket.note ?? "");
    setExpected(ticket.expectedDoneAt ? dayjs(ticket.expectedDoneAt).format("YYYY-MM-DD") : "");
    setPhotoError("");
  }, [ticket]);

  if (!ticket) return null;
  const closed = ticket.status === "DONE" || ticket.status === "CANCELLED";
  const blocking = ticket.blocksRoom && !closed;

  const submit = () => {
    const body: MaintenanceUpdateRequest = {};
    if (!closed) {
      if (status !== ticket.status) body.status = status;
      if (priority !== ticket.priority) body.priority = priority;
      if (vendor.trim() !== (ticket.vendor ?? "")) body.vendor = vendor.trim() || null;
      const current = ticket.expectedDoneAt ? dayjs(ticket.expectedDoneAt).format("YYYY-MM-DD") : "";
      if (expected !== current) body.expectedDoneAt = expected ? dayjs(expected).hour(12).toISOString() : null;
    }
    if (note.trim() !== (ticket.note ?? "")) body.note = note.trim() || null;
    if (Object.keys(body).length === 0) return onClose();
    onSubmit(ticket.id, body);
  };

  const where = ticket.room ? `${ticket.room.name} · ${ticket.room.roomType?.name ?? ""}` : ticket.location;

  return (
    <Dialog open onClose={submitting ? undefined : onClose} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: "12px" } }}>
      <DialogTitle>
        <Typography sx={{ fontSize: 18, fontWeight: 700 }}>{ticket.code} · {where}</Typography>
        <Typography sx={{ fontSize: 13, color: "#667085" }}>{ticket.category} · {t("table.reportedAt")} {dayjs(ticket.createdAt).format("DD/MM HH:mm")}</Typography>
      </DialogTitle>
      <DialogContent dividers>
        <Stack spacing={2}>
          <Typography sx={{ fontSize: 14 }}>{ticket.description}</Typography>
          {ticket.scheduleId && <Alert severity="info">{t("detail.fromSchedule")}</Alert>}
          <Stack spacing={1}>
            <Typography sx={{ fontSize: 13, fontWeight: 600 }}>{t("photos.title")} ({ticket.photos.length}/{MAX_PHOTOS_PER_TICKET})</Typography>
            <PhotoGrid
              disabled={photoBusy}
              photos={ticket.photos.map((photo) => ({ key: photo.id, url: photo.url, onRemove: () => onRemovePhoto(ticket.id, photo.id) }))}
            />
            <AddPhotosButton
              remaining={MAX_PHOTOS_PER_TICKET - ticket.photos.length}
              disabled={photoBusy}
              onPick={(files) => { setPhotoError(""); onAddPhotos(ticket.id, files); }}
              onInvalid={setPhotoError}
            />
            {photoError && <Alert severity="warning">{photoError}</Alert>}
          </Stack>
          {blocking && <Alert severity="warning">{t("detail.blockingNote", { room: ticket.room?.name })}</Alert>}
          <Stack direction={{ xs: "column", sm: "row" }} gap={2}>
            <TextField select fullWidth size="small" label={t("table.status")} value={status} disabled={closed} onChange={(e) => setStatus(e.target.value as MaintenanceStatus)}>
              {STATUSES.map((item) => (
                <MenuItem key={item} value={item} disabled={item === "DONE" && ticket.blocksRoom}>{t(`status.${item}`)}</MenuItem>
              ))}
            </TextField>
            <TextField select fullWidth size="small" label={t("table.priority")} value={priority} disabled={closed} onChange={(e) => setPriority(e.target.value as MaintenancePriority)}>
              {PRIORITIES.map((item) => <MenuItem key={item} value={item}>{t(`priority.${item}`)}</MenuItem>)}
            </TextField>
          </Stack>
          <Stack direction={{ xs: "column", sm: "row" }} gap={2}>
            <TextField fullWidth size="small" label={t("table.vendor")} value={vendor} disabled={closed} onChange={(e) => setVendor(e.target.value)} />
            <TextField fullWidth size="small" type="date" label={t("detail.expectedDone")} value={expected} disabled={closed} onChange={(e) => setExpected(e.target.value)} InputLabelProps={{ shrink: true }} />
          </Stack>
          <TextField fullWidth size="small" label={t("detail.note")} value={note} onChange={(e) => setNote(e.target.value)} inputProps={{ maxLength: 255 }} />
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 1.5 }}>
        {blocking && (
          <Button color="success" variant="outlined" onClick={() => onReopenRoom(ticket)} sx={{ mr: "auto" }}>{t("reopen.action")}</Button>
        )}
        <Button onClick={onClose} disabled={submitting}>{t("actions.cancel", { ns: "common" })}</Button>
        <Button variant="contained" onClick={submit} disabled={submitting}>{t("detail.save")}</Button>
      </DialogActions>
    </Dialog>
  );
}
