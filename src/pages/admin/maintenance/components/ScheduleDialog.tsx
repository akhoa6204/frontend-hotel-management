import { useEffect, useState } from "react";
import {
  Autocomplete,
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
import { useQuery } from "@tanstack/react-query";
import dayjs from "dayjs";
import { useTranslation } from "react-i18next";
import StaffRoomService from "@services/staff/room.service";
import type {
  MaintenancePriority,
  MaintenanceSchedule,
  MaintenanceScheduleCreateRequest,
  MaintenanceScheduleUpdateRequest,
} from "@constant/response/MaintenanceResponse";
import type { RoomResponse } from "@constant/response/RoomResponse";

interface Props {
  open: boolean;
  schedule: MaintenanceSchedule | null;
  submitting: boolean;
  onClose: () => void;
  onCreate: (body: MaintenanceScheduleCreateRequest) => void;
  onUpdate: (id: number, body: MaintenanceScheduleUpdateRequest) => void;
}

const PRIORITIES: MaintenancePriority[] = ["LOW", "MEDIUM", "HIGH"];

/** Create or edit a recurring maintenance job. The place cannot change after creation. */
export default function ScheduleDialog({ open, schedule, submitting, onClose, onCreate, onUpdate }: Props) {
  const { t } = useTranslation(["maintenance", "common"]);
  const [scope, setScope] = useState<"ROOM" | "COMMON">("ROOM");
  const [room, setRoom] = useState<RoomResponse | null>(null);
  const [location, setLocation] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<MaintenancePriority>("MEDIUM");
  const [intervalText, setIntervalText] = useState("90");
  const [nextDueAt, setNextDueAt] = useState("");

  useEffect(() => {
    if (!open) return;
    setScope(schedule && !schedule.room ? "COMMON" : "ROOM");
    setRoom(null);
    setLocation(schedule?.location ?? "");
    setCategory(schedule?.category ?? "");
    setDescription(schedule?.description ?? "");
    setPriority(schedule?.priority ?? "MEDIUM");
    setIntervalText(String(schedule?.intervalDays ?? 90));
    setNextDueAt(schedule?.nextDueAt ?? dayjs().add(1, "day").format("YYYY-MM-DD"));
  }, [open, schedule]);

  const rooms = useQuery({
    queryKey: ["maintenance-rooms"],
    queryFn: () => StaffRoomService.getList({ q: "", page: 1, limit: 100 }),
    enabled: open && !schedule,
    retry: false,
  });

  const days = Number(intervalText);
  const intervalValid = Number.isInteger(days) && days >= 1 && days <= 365;
  const valid =
    category.trim() !== "" &&
    description.trim() !== "" &&
    intervalValid &&
    nextDueAt !== "" &&
    (schedule != null || (scope === "ROOM" ? room != null : location.trim() !== ""));

  const submit = () => {
    const base = { category: category.trim(), description: description.trim(), priority, intervalDays: days, nextDueAt };
    if (schedule) return onUpdate(schedule.id, base);
    onCreate({ ...base, ...(scope === "ROOM" ? { roomId: room?.id } : { location: location.trim() }) });
  };

  return (
    <Dialog open={open} onClose={submitting ? undefined : onClose} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: "12px" } }}>
      <DialogTitle sx={{ fontWeight: 700 }}>{schedule ? t("schedules.editTitle") : t("schedules.addTitle")}</DialogTitle>
      <DialogContent dividers>
        <Stack spacing={2}>
          {schedule ? (
            <Typography sx={{ fontSize: 14, fontWeight: 600 }}>{schedule.room?.name ?? schedule.location}</Typography>
          ) : (
            <>
              <ToggleButtonGroup exclusive size="small" value={scope} onChange={(_, value) => value && setScope(value)}>
                <ToggleButton value="ROOM">{t("scope.ROOM")}</ToggleButton>
                <ToggleButton value="COMMON">{t("scope.COMMON")}</ToggleButton>
              </ToggleButtonGroup>
              {scope === "ROOM" ? (
                <Autocomplete
                  options={rooms.data?.data ?? []}
                  value={room}
                  loading={rooms.isLoading}
                  onChange={(_, value) => setRoom(value)}
                  getOptionLabel={(option) => `${option.name} · ${option.roomType?.name ?? ""}`}
                  isOptionEqualToValue={(a, b) => a.id === b.id}
                  renderInput={(params) => <TextField {...params} size="small" label={t("report.room")} />}
                  noOptionsText={rooms.isError ? t("report.roomsUnavailable") : undefined}
                />
              ) : (
                <TextField size="small" label={t("report.location")} placeholder={t("report.locationPlaceholder")} value={location} onChange={(e) => setLocation(e.target.value)} inputProps={{ maxLength: 120 }} />
              )}
            </>
          )}
          <TextField size="small" label={t("report.category")} placeholder={t("report.categoryPlaceholder")} value={category} onChange={(e) => setCategory(e.target.value)} inputProps={{ maxLength: 60 }} />
          <TextField size="small" label={t("schedules.work")} value={description} onChange={(e) => setDescription(e.target.value)} multiline minRows={2} inputProps={{ maxLength: 2000 }} />
          <Stack direction={{ xs: "column", sm: "row" }} gap={2}>
            <TextField
              fullWidth
              size="small"
              type="number"
              label={t("schedules.interval")}
              value={intervalText}
              onChange={(e) => setIntervalText(e.target.value)}
              error={!intervalValid}
              helperText={!intervalValid ? t("schedules.intervalRule") : undefined}
              inputProps={{ min: 1, max: 365 }}
            />
            <TextField fullWidth size="small" type="date" label={t("schedules.nextDue")} value={nextDueAt} onChange={(e) => setNextDueAt(e.target.value)} InputLabelProps={{ shrink: true }} />
          </Stack>
          <Stack spacing={0.75}>
            <Typography sx={{ fontSize: 13, fontWeight: 600 }}>{t("report.priority")}</Typography>
            <ToggleButtonGroup exclusive fullWidth size="small" value={priority} onChange={(_, value) => value && setPriority(value)}>
              {PRIORITIES.map((item) => <ToggleButton key={item} value={item}>{t(`priority.${item}`)}</ToggleButton>)}
            </ToggleButtonGroup>
          </Stack>
          <Typography sx={{ fontSize: 12.5, color: "#667085" }}>{t("schedules.hint")}</Typography>
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 1.5 }}>
        <Button onClick={onClose} disabled={submitting}>{t("actions.cancel", { ns: "common" })}</Button>
        <Button variant="contained" disabled={!valid || submitting} onClick={submit}>{t("detail.save")}</Button>
      </DialogActions>
    </Dialog>
  );
}
