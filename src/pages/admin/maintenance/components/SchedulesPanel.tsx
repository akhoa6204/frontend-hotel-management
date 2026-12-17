import { useState } from "react";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Stack,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
} from "@mui/material";
import { Add } from "@mui/icons-material";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import dayjs from "dayjs";
import { useTranslation } from "react-i18next";
import StaffMaintenanceService from "@services/staff/maintenance.service";
import type {
  MaintenanceSchedule,
  MaintenanceScheduleCreateRequest,
  MaintenanceScheduleUpdateRequest,
} from "@constant/response/MaintenanceResponse";
import ScheduleDialog from "./ScheduleDialog";

interface Props {
  onSuccess: (message: string) => void;
  onError: (error: unknown) => void;
}

/** "Recurring" tab: list of maintenance schedules with add, edit and pause. */
export default function SchedulesPanel({ onSuccess, onError }: Props) {
  const { t } = useTranslation("maintenance");
  const queryClient = useQueryClient();
  const [dialog, setDialog] = useState<{ open: boolean; schedule: MaintenanceSchedule | null }>({ open: false, schedule: null });

  const schedules = useQuery({ queryKey: ["maintenance", "schedules"], queryFn: StaffMaintenanceService.listSchedules });
  const refresh = () => queryClient.invalidateQueries({ queryKey: ["maintenance", "schedules"] });

  const mCreate = useMutation({
    mutationFn: (body: MaintenanceScheduleCreateRequest) => StaffMaintenanceService.createSchedule(body),
    onSuccess: () => { setDialog({ open: false, schedule: null }); refresh(); onSuccess(t("schedules.created")); },
    onError,
  });
  const mUpdate = useMutation({
    mutationFn: ({ id, body }: { id: number; body: MaintenanceScheduleUpdateRequest }) => StaffMaintenanceService.updateSchedule(id, body),
    onSuccess: () => { setDialog({ open: false, schedule: null }); refresh(); onSuccess(t("schedules.updated")); },
    onError,
  });

  const today = dayjs().format("YYYY-MM-DD");
  const rows = schedules.data ?? [];

  return (
    <>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ px: 2, py: 1.5 }}>
        <Typography sx={{ fontSize: 13, color: "#667085" }}>{t("schedules.subtitle")}</Typography>
        <Button size="small" variant="outlined" startIcon={<Add />} onClick={() => setDialog({ open: true, schedule: null })}>{t("schedules.add")}</Button>
      </Stack>
      {schedules.isLoading && <Stack alignItems="center" py={6}><CircularProgress size={26} /></Stack>}
      {schedules.isError && <Alert severity="error" sx={{ m: 2 }}>{t("messages.loadFailed")}</Alert>}
      {schedules.data && (
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                {["location", "work", "interval", "nextDue", "active"].map((key) => (
                  <TableCell key={key} sx={{ fontSize: 12.5, color: "#667085", fontWeight: 700 }}>{t(`schedules.table.${key}`)}</TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.length === 0 && (
                <TableRow><TableCell colSpan={5} sx={{ py: 4, textAlign: "center", color: "#667085" }}>{t("schedules.empty")}</TableCell></TableRow>
              )}
              {rows.map((row) => (
                <TableRow key={row.id} hover onClick={() => setDialog({ open: true, schedule: row })} sx={{ cursor: "pointer", opacity: row.isActive ? 1 : 0.6 }}>
                  <TableCell sx={{ minWidth: 120 }}>
                    <Typography sx={{ fontSize: 13.5, fontWeight: 600 }}>{row.room?.name ?? row.location}</Typography>
                    <Typography sx={{ fontSize: 12, color: "#667085" }}>{row.room ? t("scope.ROOM") : t("scope.COMMON")}</Typography>
                  </TableCell>
                  <TableCell sx={{ maxWidth: 280 }}>
                    <Typography noWrap sx={{ fontSize: 13.5 }}>{row.description}</Typography>
                    <Typography sx={{ fontSize: 12, color: "#667085" }}>{row.category} · {t(`priority.${row.priority}`)}</Typography>
                  </TableCell>
                  <TableCell sx={{ whiteSpace: "nowrap" }}>{t("schedules.everyDays", { count: row.intervalDays })}</TableCell>
                  <TableCell sx={{ whiteSpace: "nowrap" }}>
                    {dayjs(row.nextDueAt).format("DD/MM/YYYY")}
                    {row.isActive && row.nextDueAt <= today && (
                      <Chip size="small" label={t("schedules.due")} sx={{ ml: 1, bgcolor: "#FFF5E5", color: "#9A6518", fontWeight: 600 }} />
                    )}
                  </TableCell>
                  <TableCell onClick={(e) => e.stopPropagation()}>
                    <Tooltip title={row.isActive ? t("schedules.pause") : t("schedules.resume")}>
                      <Box component="span">
                        <Switch
                          size="small"
                          checked={row.isActive}
                          disabled={mUpdate.isPending}
                          onChange={(e) => mUpdate.mutate({ id: row.id, body: { isActive: e.target.checked } })}
                        />
                      </Box>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
      <ScheduleDialog
        open={dialog.open}
        schedule={dialog.schedule}
        submitting={mCreate.isPending || mUpdate.isPending}
        onClose={() => setDialog({ open: false, schedule: null })}
        onCreate={(body) => mCreate.mutate(body)}
        onUpdate={(id, body) => mUpdate.mutate({ id, body })}
      />
    </>
  );
}
