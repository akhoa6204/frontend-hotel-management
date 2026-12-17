import { useState } from "react";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Paper,
  Stack,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tabs,
  Typography,
} from "@mui/material";
import { Add } from "@mui/icons-material";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import dayjs from "dayjs";
import { useTranslation } from "react-i18next";
import { GlobalSnackbar, Pager } from "@components/index";
import useSnackbar from "@hooks/useSnackbar";
import StaffMaintenanceService, { type MaintenanceListParams } from "@services/staff/maintenance.service";
import type {
  MaintenanceCreateRequest,
  MaintenanceTicket,
  MaintenanceUpdateRequest,
} from "@constant/response/MaintenanceResponse";
import ReportIssueDialog from "./components/ReportIssueDialog";
import TicketDialog from "./components/TicketDialog";
import ReopenRoomDialog from "./components/ReopenRoomDialog";
import SchedulesPanel from "./components/SchedulesPanel";

type ListTab = "ACTIVE" | "ALL" | "ROOM" | "COMMON";
type TabKey = ListTab | "SCHEDULES";

const TAB_PARAMS: Record<ListTab, Pick<MaintenanceListParams, "status" | "scope">> = {
  ACTIVE: { status: "ACTIVE" },
  ALL: {},
  ROOM: { scope: "ROOM" },
  COMMON: { scope: "COMMON" },
};

const PRIORITY_STYLE = {
  HIGH: { bg: "#FEF3F2", fg: "#B42318" },
  MEDIUM: { bg: "#FFF5E5", fg: "#9A6518" },
  LOW: { bg: "#F2F4F7", fg: "#475467" },
} as const;

const STATUS_STYLE = {
  OPEN: { bg: "#FEF3F2", fg: "#B42318" },
  IN_PROGRESS: { bg: "#EAF4FF", fg: "#1D6FC2" },
  WAITING_PARTS: { bg: "#FFF5E5", fg: "#9A6518" },
  DONE: { bg: "#EAF6F0", fg: "#246548" },
  CANCELLED: { bg: "#F2F4F7", fg: "#667085" },
} as const;

const getErrorMessage = (error: unknown, fallback: string) => {
  const candidate = error as { message?: string; response?: { data?: { message?: string } } } | null;
  return candidate?.response?.data?.message || candidate?.message || fallback;
};

const MaintenancePage = () => {
  const { t } = useTranslation(["maintenance", "common"]);
  const queryClient = useQueryClient();
  const { alert, showSuccess, showError, closeSnackbar } = useSnackbar();
  const [tab, setTab] = useState<TabKey>("ACTIVE");
  const [page, setPage] = useState(1);
  const [reportOpen, setReportOpen] = useState(false);
  const [selected, setSelected] = useState<MaintenanceTicket | null>(null);
  const [reopenTarget, setReopenTarget] = useState<{ ticketId: number; code: string; roomName: string | null; roomType?: string | null } | null>(null);

  const showSchedules = tab === "SCHEDULES";
  const params: MaintenanceListParams = { page, limit: 10, ...(showSchedules ? {} : TAB_PARAMS[tab]) };
  const list = useQuery({ queryKey: ["maintenance", params], queryFn: () => StaffMaintenanceService.list(params), enabled: !showSchedules });
  const summary = useQuery({ queryKey: ["maintenance", "summary"], queryFn: StaffMaintenanceService.summary });

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ["maintenance"] });
    queryClient.invalidateQueries({ queryKey: ["room-calendar"] });
  };

  const mCreate = useMutation({
    mutationFn: async ({ body, photos }: { body: MaintenanceCreateRequest; photos: File[] }) => {
      const ticket = await StaffMaintenanceService.create(body);
      if (photos.length === 0) return { ticket, photoFailed: false };
      try {
        return { ticket: await StaffMaintenanceService.addPhotos(ticket.id, photos), photoFailed: false };
      } catch {
        return { ticket, photoFailed: true };
      }
    },
    onSuccess: ({ ticket, photoFailed }) => {
      setReportOpen(false);
      refresh();
      if (photoFailed) showError(t("photos.uploadFailedAfterCreate", { code: ticket.code }));
      else showSuccess(t("messages.reported", { code: ticket.code }));
    },
    onError: (error) => showError(getErrorMessage(error, t("messages.failed"))),
  });
  const mAddPhotos = useMutation({
    mutationFn: ({ id, files }: { id: number; files: File[] }) => StaffMaintenanceService.addPhotos(id, files),
    onSuccess: (ticket) => { setSelected(ticket); refresh(); showSuccess(t("photos.added")); },
    onError: (error) => showError(getErrorMessage(error, t("messages.failed"))),
  });
  const mRemovePhoto = useMutation({
    mutationFn: ({ id, photoId }: { id: number; photoId: number }) => StaffMaintenanceService.removePhoto(id, photoId),
    onSuccess: (ticket) => { setSelected(ticket); refresh(); showSuccess(t("photos.removed")); },
    onError: (error) => showError(getErrorMessage(error, t("messages.failed"))),
  });
  const mUpdate = useMutation({
    mutationFn: ({ id, body }: { id: number; body: MaintenanceUpdateRequest }) => StaffMaintenanceService.update(id, body),
    onSuccess: () => { setSelected(null); refresh(); showSuccess(t("messages.updated")); },
    onError: (error) => showError(getErrorMessage(error, t("messages.failed"))),
  });
  const mReopen = useMutation({
    mutationFn: (id: number) => StaffMaintenanceService.reopenRoom(id),
    onSuccess: (ticket) => {
      setReopenTarget(null);
      setSelected(null);
      refresh();
      showSuccess(t("messages.reopened", { room: ticket.room?.name, code: ticket.code }));
    },
    onError: (error) => showError(getErrorMessage(error, t("messages.failed"))),
  });

  const s = summary.data;
  const cards = [
    { label: t("cards.open"), value: s?.open, hint: t("cards.openHint", { count: s?.highOpen ?? 0 }) },
    { label: t("cards.unassigned"), value: s?.unassigned, hint: t("cards.unassignedHint") },
    { label: t("cards.avgResolve"), value: s?.averageResolveHours != null ? t("cards.hours", { value: s.averageResolveHours.toLocaleString("vi-VN") }) : "—", hint: t("cards.thisMonth") },
    { label: t("cards.outOfService"), value: s?.outOfServiceRooms.length, hint: s?.outOfServiceRooms.map((item) => item.room.name).join(", ") || t("cards.none") },
  ];

  const tickets = list.data?.data ?? [];
  const pagination = list.data?.pagination;

  return (
    <>
      <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" gap={2} sx={{ mb: 2.5 }}>
        <Box>
          <Typography component="h1" sx={{ color: "#163B47", fontSize: { xs: 26, md: 29 }, fontWeight: 700 }}>{t("title")}</Typography>
          <Typography sx={{ mt: 0.5, color: "#667085", fontSize: 13.5 }}>
            {t("subtitle", { count: s?.lastSevenDays ?? 0, rooms: s?.outOfServiceRooms.length ?? 0 })}
          </Typography>
        </Box>
        <Button variant="contained" startIcon={<Add />} onClick={() => setReportOpen(true)} sx={{ alignSelf: { sm: "center" }, borderRadius: "8px" }}>{t("report.action")}</Button>
      </Stack>

      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr 1fr", md: "repeat(4, 1fr)" }, gap: 2, mb: 2.5 }}>
        {cards.map((card) => (
          <Paper key={card.label} variant="outlined" sx={{ p: 2, borderRadius: "12px", borderColor: "#E4E7EC" }}>
            <Typography sx={{ fontSize: 12.5, color: "#667085", fontWeight: 600 }}>{card.label}</Typography>
            <Typography sx={{ mt: 0.5, fontSize: 26, fontWeight: 700, color: "#163B47" }}>{card.value ?? "—"}</Typography>
            <Typography noWrap sx={{ fontSize: 12.5, color: "#667085" }}>{card.hint}</Typography>
          </Paper>
        ))}
      </Box>

      <Stack direction={{ xs: "column", lg: "row" }} gap={2.5} alignItems="flex-start">
        <Paper variant="outlined" sx={{ flex: 1, minWidth: 0, width: "100%", borderRadius: "12px", borderColor: "#E4E7EC" }}>
          <Tabs value={tab} onChange={(_, value: TabKey) => { setTab(value); setPage(1); }} sx={{ px: 1, borderBottom: "1px solid #E4E7EC" }}>
            {([...Object.keys(TAB_PARAMS), "SCHEDULES"] as TabKey[]).map((key) => <Tab key={key} value={key} label={t(`tabs.${key}`)} />)}
          </Tabs>
          {showSchedules && <SchedulesPanel onSuccess={showSuccess} onError={(error) => showError(getErrorMessage(error, t("messages.failed")))} />}
          {!showSchedules && list.isLoading && <Stack alignItems="center" py={6}><CircularProgress size={26} /></Stack>}
          {!showSchedules && list.isError && <Alert severity="error" sx={{ m: 2 }}>{t("messages.loadFailed")}</Alert>}
          {!showSchedules && list.data && (
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    {["code", "location", "description", "priority", "vendor", "status", "reportedAt"].map((key) => (
                      <TableCell key={key} sx={{ fontSize: 12.5, color: "#667085", fontWeight: 700 }}>{t(`table.${key}`)}</TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {tickets.length === 0 && (
                    <TableRow><TableCell colSpan={7} sx={{ py: 4, textAlign: "center", color: "#667085" }}>{t("table.empty")}</TableCell></TableRow>
                  )}
                  {tickets.map((ticket) => (
                    <TableRow key={ticket.id} hover onClick={() => setSelected(ticket)} sx={{ cursor: "pointer" }}>
                      <TableCell sx={{ fontWeight: 700, whiteSpace: "nowrap" }}>{ticket.code}</TableCell>
                      <TableCell sx={{ minWidth: 120 }}>
                        <Typography sx={{ fontSize: 13.5, fontWeight: 600 }}>{ticket.room?.name ?? ticket.location}</Typography>
                        <Typography sx={{ fontSize: 12, color: "#667085" }}>{ticket.room?.roomType?.name ?? t("scope.COMMON")}</Typography>
                      </TableCell>
                      <TableCell sx={{ maxWidth: 260 }}>
                        <Typography noWrap sx={{ fontSize: 13.5 }}>{ticket.description}</Typography>
                        <Typography sx={{ fontSize: 12, color: "#667085" }}>{ticket.category}</Typography>
                      </TableCell>
                      <TableCell><Chip size="small" label={t(`priority.${ticket.priority}`)} sx={{ bgcolor: PRIORITY_STYLE[ticket.priority].bg, color: PRIORITY_STYLE[ticket.priority].fg, fontWeight: 600 }} /></TableCell>
                      <TableCell sx={{ minWidth: 140 }}>
                        <Typography sx={{ fontSize: 13.5 }}>{ticket.vendor ?? "—"}</Typography>
                        {ticket.note && <Typography noWrap sx={{ fontSize: 12, color: "#667085", maxWidth: 160 }}>{ticket.note}</Typography>}
                      </TableCell>
                      <TableCell><Chip size="small" label={t(`status.${ticket.status}`)} sx={{ bgcolor: STATUS_STYLE[ticket.status].bg, color: STATUS_STYLE[ticket.status].fg, fontWeight: 600 }} /></TableCell>
                      <TableCell sx={{ whiteSpace: "nowrap", fontSize: 13 }}>{dayjs(ticket.createdAt).format("DD/MM HH:mm")}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
          {!showSchedules && pagination && pagination.totalPages > 1 && (
            <Box sx={{ p: 1.5 }}><Pager page={pagination.page} totalPages={pagination.totalPages} onChange={setPage} /></Box>
          )}
        </Paper>

        <Paper variant="outlined" sx={{ width: { xs: "100%", lg: 320 }, flexShrink: 0, p: 2, borderRadius: "12px", borderColor: "#E4E7EC" }}>
          <Typography sx={{ fontSize: 15, fontWeight: 700, color: "#163B47", mb: 1.5 }}>{t("outOfService.title")}</Typography>
          {s?.outOfServiceRooms.length === 0 && <Typography sx={{ fontSize: 13, color: "#667085" }}>{t("outOfService.none")}</Typography>}
          <Stack spacing={1.5}>
            {s?.outOfServiceRooms.map((item) => (
              <Box key={item.room.id} sx={{ p: 1.5, borderRadius: "10px", border: "1px solid #F7B5AE", bgcolor: "#FFFBFA" }}>
                <Typography sx={{ fontWeight: 700 }}>{item.room.name} · <Box component="span" sx={{ fontWeight: 500, color: "#667085" }}>{item.room.roomType?.name}</Box></Typography>
                <Typography sx={{ fontSize: 13, mt: 0.5 }}>
                  {item.ticket.category}
                  {item.ticket.expectedDoneAt && ` · ${t("outOfService.expected", { date: dayjs(item.ticket.expectedDoneAt).format("DD/MM") })}`}
                </Typography>
                {item.affectedBookings.length > 0 && (
                  <Typography sx={{ fontSize: 12.5, color: "#B42318", mt: 0.5 }}>
                    {t("outOfService.affected", {
                      count: item.affectedBookings.length,
                      list: item.affectedBookings.map((b) => `${b.bookingCode}, ${dayjs(b.checkInDate).format("DD/MM")}`).join("; "),
                    })}
                  </Typography>
                )}
                <Button
                  size="small"
                  variant="outlined"
                  color="success"
                  sx={{ mt: 1 }}
                  onClick={() => setReopenTarget({ ticketId: item.ticket.id, code: item.ticket.code, roomName: item.room.name, roomType: item.room.roomType?.name })}
                >
                  {t("reopen.action")}
                </Button>
              </Box>
            ))}
          </Stack>
        </Paper>
      </Stack>

      <ReportIssueDialog open={reportOpen} submitting={mCreate.isPending} onClose={() => setReportOpen(false)} onSubmit={(body, photos) => mCreate.mutate({ body, photos })} />
      <TicketDialog
        ticket={selected}
        submitting={mUpdate.isPending}
        onClose={() => setSelected(null)}
        onSubmit={(id, body) => mUpdate.mutate({ id, body })}
        photoBusy={mAddPhotos.isPending || mRemovePhoto.isPending}
        onAddPhotos={(id, files) => mAddPhotos.mutate({ id, files })}
        onRemovePhoto={(id, photoId) => mRemovePhoto.mutate({ id, photoId })}
        onReopenRoom={(ticket) => setReopenTarget({ ticketId: ticket.id, code: ticket.code, roomName: ticket.room?.name ?? null, roomType: ticket.room?.roomType?.name })}
      />
      <ReopenRoomDialog target={reopenTarget} submitting={mReopen.isPending} onClose={() => setReopenTarget(null)} onConfirm={(id) => mReopen.mutate(id)} />
      <GlobalSnackbar alert={alert} closeSnackbar={closeSnackbar} />
    </>
  );
};

export default MaintenancePage;
