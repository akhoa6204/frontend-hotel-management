import { useEffect, useState } from "react";
import {
  Alert,
  Autocomplete,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Stack,
  Switch,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import StaffRoomService from "@services/staff/room.service";
import type { MaintenanceCreateRequest, MaintenancePriority } from "@constant/response/MaintenanceResponse";
import type { RoomResponse } from "@constant/response/RoomResponse";
import { AddPhotosButton, PhotoGrid } from "./PhotoPicker";
import { MAX_PHOTOS_PER_UPLOAD, useFilePreviews } from "./photoRules";

interface Props {
  open: boolean;
  submitting: boolean;
  onClose: () => void;
  onSubmit: (body: MaintenanceCreateRequest, photos: File[]) => void;
}

const PRIORITIES: MaintenancePriority[] = ["LOW", "MEDIUM", "HIGH"];

export default function ReportIssueDialog({ open, submitting, onClose, onSubmit }: Props) {
  const { t } = useTranslation(["maintenance", "common"]);
  const [scope, setScope] = useState<"ROOM" | "COMMON">("ROOM");
  const [room, setRoom] = useState<RoomResponse | null>(null);
  const [location, setLocation] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<MaintenancePriority>("MEDIUM");
  const [blocksRoom, setBlocksRoom] = useState(false);
  const [photos, setPhotos] = useState<File[]>([]);
  const [photoError, setPhotoError] = useState("");
  const previews = useFilePreviews(photos);

  useEffect(() => {
    if (!open) return;
    setScope("ROOM");
    setRoom(null);
    setLocation("");
    setCategory("");
    setDescription("");
    setPriority("MEDIUM");
    setBlocksRoom(false);
    setPhotos([]);
    setPhotoError("");
  }, [open]);

  const rooms = useQuery({
    queryKey: ["maintenance-rooms"],
    queryFn: () => StaffRoomService.getList({ q: "", page: 1, limit: 100 }),
    enabled: open,
    retry: false,
  });
  const roomOptions = rooms.data?.data ?? [];
  const occupied = room?.status?.startsWith("OCCUPIED") ?? false;

  const valid =
    category.trim() !== "" &&
    description.trim() !== "" &&
    (scope === "ROOM" ? room != null : location.trim() !== "") &&
    !(blocksRoom && occupied);

  const submit = () =>
    onSubmit({
      ...(scope === "ROOM" ? { roomId: room?.id } : { location: location.trim() }),
      category: category.trim(),
      description: description.trim(),
      priority,
      blocksRoom: scope === "ROOM" && blocksRoom,
    }, photos);

  return (
    <Dialog open={open} onClose={submitting ? undefined : onClose} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: "12px" } }}>
      <DialogTitle sx={{ fontWeight: 700 }}>{t("report.title")}</DialogTitle>
      <DialogContent dividers>
        <Stack spacing={2}>
          <ToggleButtonGroup exclusive size="small" value={scope} onChange={(_, value) => value && setScope(value)}>
            <ToggleButton value="ROOM">{t("scope.ROOM")}</ToggleButton>
            <ToggleButton value="COMMON">{t("scope.COMMON")}</ToggleButton>
          </ToggleButtonGroup>
          {scope === "ROOM" ? (
            <Autocomplete
              options={roomOptions}
              value={room}
              loading={rooms.isLoading}
              onChange={(_, value) => setRoom(value)}
              getOptionLabel={(option) => `${option.name} · ${option.roomType?.name ?? ""}`}
              isOptionEqualToValue={(a, b) => a.id === b.id}
              renderInput={(params) => <TextField {...params} size="small" label={t("report.room")} />}
              noOptionsText={rooms.isError ? t("report.roomsUnavailable") : undefined}
            />
          ) : (
            <TextField size="small" label={t("report.location")} placeholder={t("report.locationPlaceholder")} value={location} onChange={(e) => setLocation(e.target.value)} />
          )}
          <TextField size="small" label={t("report.category")} placeholder={t("report.categoryPlaceholder")} value={category} onChange={(e) => setCategory(e.target.value)} inputProps={{ maxLength: 60 }} />
          <TextField size="small" label={t("report.description")} value={description} onChange={(e) => setDescription(e.target.value)} multiline minRows={3} inputProps={{ maxLength: 2000 }} />
          <Stack spacing={1}>
            <Typography sx={{ fontSize: 13, fontWeight: 600 }}>{t("photos.title")}</Typography>
            <PhotoGrid photos={previews.map((url, index) => ({ key: url, url, onRemove: () => setPhotos((list) => list.filter((_, i) => i !== index)) }))} />
            <AddPhotosButton
              remaining={MAX_PHOTOS_PER_UPLOAD - photos.length}
              disabled={submitting}
              onPick={(files) => { setPhotoError(""); setPhotos((list) => [...list, ...files]); }}
              onInvalid={setPhotoError}
            />
            {photoError && <Alert severity="warning">{photoError}</Alert>}
          </Stack>
          <Stack spacing={0.75}>
            <Typography sx={{ fontSize: 13, fontWeight: 600 }}>{t("report.priority")}</Typography>
            <ToggleButtonGroup exclusive fullWidth size="small" value={priority} onChange={(_, value) => value && setPriority(value)}>
              {PRIORITIES.map((item) => <ToggleButton key={item} value={item}>{t(`priority.${item}`)}</ToggleButton>)}
            </ToggleButtonGroup>
          </Stack>
          {scope === "ROOM" && (
            <>
              <FormControlLabel
                control={<Switch checked={blocksRoom} onChange={(e) => setBlocksRoom(e.target.checked)} />}
                label={
                  <Stack>
                    <Typography sx={{ fontSize: 14, fontWeight: 600 }}>{t("report.blocksRoom")}</Typography>
                    <Typography sx={{ fontSize: 12.5, color: "#667085" }}>{t("report.blocksRoomHint", { room: room?.name ?? "" })}</Typography>
                  </Stack>
                }
              />
              {blocksRoom && occupied && <Alert severity="warning">{t("report.occupied")}</Alert>}
            </>
          )}
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 1.5 }}>
        <Button onClick={onClose} disabled={submitting}>{t("actions.cancel", { ns: "common" })}</Button>
        <Button variant="contained" disabled={!valid || submitting} onClick={submit}>{t("report.submit")}</Button>
      </DialogActions>
    </Dialog>
  );
}
