import { useState } from "react";
import {
  Alert, Box, Button, Chip, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, Paper, Stack,
  Tab, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Tabs, TextField, Typography,
} from "@mui/material";
import { Add } from "@mui/icons-material";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import dayjs from "dayjs";
import { useTranslation } from "react-i18next";
import { GlobalSnackbar, Pager } from "@components/index";
import useSnackbar from "@hooks/useSnackbar";
import StaffGuestRequestService, { type GuestRequestListParams } from "@services/staff/guestRequest.service";
import StaffBookingService from "@services/staff/booking.service";
import { GUEST_REQUEST_TYPES, type GuestRequest, type GuestRequestStatus, type GuestRequestType } from "@constant/response/GuestRequestResponse";

type TabKey = "ACTIVE" | "DONE" | "ALL";
const TAB_STATUS: Record<TabKey, GuestRequestListParams["status"]> = { ACTIVE: "ACTIVE", DONE: "DONE", ALL: undefined };

const STATUS_STYLE: Record<GuestRequestStatus, { bg: string; fg: string }> = {
  OPEN: { bg: "#FEF3F2", fg: "#B42318" },
  IN_PROGRESS: { bg: "#EAF4FF", fg: "#1D6FC2" },
  DONE: { bg: "#EAF6F0", fg: "#246548" },
  CANCELLED: { bg: "#F2F4F7", fg: "#667085" },
};

const getErrorMessage = (error: unknown, fallback: string) => {
  const candidate = error as { message?: string; response?: { data?: { message?: string } } } | null;
  return candidate?.response?.data?.message || candidate?.message || fallback;
};

const GuestRequestsPage = () => {
  const { t } = useTranslation("guestRequests");
  const queryClient = useQueryClient();
  const { alert, showSuccess, showError, closeSnackbar } = useSnackbar();
  const [tab, setTab] = useState<TabKey>("ACTIVE");
  const [type, setType] = useState<GuestRequestType | "">("");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState<{ bookingId: number | ""; type: GuestRequestType; content: string }>({ bookingId: "", type: "HOUSEKEEPING", content: "" });
  const [closing, setClosing] = useState<{ request: GuestRequest; status: "DONE" | "CANCELLED"; note: string } | null>(null);

  const params: GuestRequestListParams = { page, limit: 10, status: TAB_STATUS[tab], ...(type ? { type } : {}), ...(q.trim() ? { q: q.trim() } : {}) };
  const list = useQuery({ queryKey: ["guest-requests", params], queryFn: () => StaffGuestRequestService.list(params) });
  const staying = useQuery({
    queryKey: ["bookings", "checked-in"],
    queryFn: () => StaffBookingService.getList({ status: "CHECKED_IN", limit: 100 } as never),
    enabled: createOpen,
  });

  const refresh = () => queryClient.invalidateQueries({ queryKey: ["guest-requests"] });
  const mCreate = useMutation({
    mutationFn: () => StaffGuestRequestService.create({ bookingId: Number(form.bookingId), type: form.type, content: form.content.trim() }),
    onSuccess: (request) => { setCreateOpen(false); setForm({ bookingId: "", type: "HOUSEKEEPING", content: "" }); refresh(); showSuccess(t("messages.created", { code: request.code })); },
    onError: (error) => showError(getErrorMessage(error, t("messages.failed"))),
  });
  const mUpdate = useMutation({
    mutationFn: ({ id, status, note }: { id: number; status: GuestRequestStatus; note?: string }) =>
      StaffGuestRequestService.update(id, { status, ...(note?.trim() ? { note: note.trim() } : {}) }),
    onSuccess: (request) => { setClosing(null); refresh(); showSuccess(t("messages.updated", { code: request.code, status: t(`status.${request.status}`) })); },
    onError: (error) => showError(getErrorMessage(error, t("messages.failed"))),
  });

  const summary = list.data?.data.summary;
  const rows = list.data?.data.items ?? [];
  const pagination = list.data?.pagination;
  const cards: { key: GuestRequestStatus; label: string }[] = [
    { key: "OPEN", label: t("cards.open") },
    { key: "IN_PROGRESS", label: t("cards.inProgress") },
    { key: "DONE", label: t("cards.done") },
  ];

  return (
    <>
      <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" gap={2} sx={{ mb: 2.5 }}>
        <Box>
          <Typography component="h1" sx={{ color: "#163B47", fontSize: { xs: 26, md: 29 }, fontWeight: 700 }}>{t("title")}</Typography>
          <Typography sx={{ mt: 0.5, color: "#667085", fontSize: 13.5 }}>{t("subtitle")}</Typography>
        </Box>
        <Button variant="contained" startIcon={<Add />} onClick={() => setCreateOpen(true)} sx={{ alignSelf: { sm: "center" }, borderRadius: "8px" }}>{t("create.action")}</Button>
      </Stack>

      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr 1fr 1fr" }, gap: 2, mb: 2.5 }}>
        {cards.map((card) => (
          <Paper key={card.key} variant="outlined" sx={{ p: 2, borderRadius: "12px", borderColor: "#E4E7EC" }}>
            <Typography sx={{ fontSize: 12.5, color: "#667085", fontWeight: 600 }}>{card.label}</Typography>
            <Typography sx={{ mt: 0.5, fontSize: 26, fontWeight: 700, color: STATUS_STYLE[card.key].fg }}>{summary?.[card.key] ?? "—"}</Typography>
          </Paper>
        ))}
      </Box>

      <Paper variant="outlined" sx={{ borderRadius: "12px", borderColor: "#E4E7EC" }}>
        <Stack direction={{ xs: "column", md: "row" }} justifyContent="space-between" alignItems={{ md: "center" }} gap={1.5} sx={{ px: 1, pr: 2, borderBottom: "1px solid #E4E7EC" }}>
          <Tabs value={tab} onChange={(_, value: TabKey) => { setTab(value); setPage(1); }}>
            {(Object.keys(TAB_STATUS) as TabKey[]).map((key) => <Tab key={key} value={key} label={t(`tabs.${key}`)} />)}
          </Tabs>
          <Stack direction="row" gap={1.5} sx={{ py: { xs: 1, md: 0 }, pl: { xs: 1, md: 0 } }}>
            <TextField size="small" placeholder={t("search")} value={q} onChange={(event) => { setQ(event.target.value); setPage(1); }} sx={{ minWidth: 220 }} />
            <TextField size="small" select value={type} onChange={(event) => { setType(event.target.value as GuestRequestType | ""); setPage(1); }} sx={{ minWidth: 160 }} SelectProps={{ displayEmpty: true }}>
              <MenuItem value="">{t("allTypes")}</MenuItem>
              {GUEST_REQUEST_TYPES.map((value) => <MenuItem key={value} value={value}>{t(`type.${value}`)}</MenuItem>)}
            </TextField>
          </Stack>
        </Stack>
        {list.isLoading && <Stack alignItems="center" py={6}><CircularProgress size={26} /></Stack>}
        {list.isError && <Alert severity="error" sx={{ m: 2 }}>{getErrorMessage(list.error, t("messages.loadFailed"))}</Alert>}
        {list.data && (
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  {["code", "room", "type", "content", "status", "createdAt", "actions"].map((key) => (
                    <TableCell key={key} sx={{ fontSize: 12.5, color: "#667085", fontWeight: 700 }}>{t(`table.${key}`)}</TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {rows.length === 0 && <TableRow><TableCell colSpan={7} sx={{ py: 4, textAlign: "center", color: "#667085" }}>{t("table.empty")}</TableCell></TableRow>}
                {rows.map((request) => (
                  <TableRow key={request.id} hover>
                    <TableCell sx={{ fontWeight: 700, whiteSpace: "nowrap" }}>
                      {request.code}
                      <Typography sx={{ fontSize: 12, color: "#667085" }}>{t(`source.${request.source}`)}</Typography>
                    </TableCell>
                    <TableCell sx={{ minWidth: 130 }}>
                      <Typography sx={{ fontSize: 13.5, fontWeight: 600 }}>{request.room ? t("roomName", { room: request.room.name }) : "—"}</Typography>
                      <Typography sx={{ fontSize: 12, color: "#667085" }}>{request.guestName} · {request.bookingCode}</Typography>
                    </TableCell>
                    <TableCell sx={{ whiteSpace: "nowrap" }}>{t(`type.${request.type}`)}</TableCell>
                    <TableCell sx={{ maxWidth: 320 }}>
                      <Typography sx={{ fontSize: 13.5 }}>{request.content}</Typography>
                      {request.note && <Typography sx={{ fontSize: 12, color: "#667085" }}>{t("noteBy", { note: request.note, name: request.handledBy?.fullName ?? "" })}</Typography>}
                    </TableCell>
                    <TableCell><Chip size="small" label={t(`status.${request.status}`)} sx={{ bgcolor: STATUS_STYLE[request.status].bg, color: STATUS_STYLE[request.status].fg, fontWeight: 600 }} /></TableCell>
                    <TableCell sx={{ whiteSpace: "nowrap", fontSize: 13 }}>{dayjs(request.createdAt).format("DD/MM HH:mm")}</TableCell>
                    <TableCell sx={{ whiteSpace: "nowrap" }}>
                      {request.status === "OPEN" && (
                        <Button size="small" disabled={mUpdate.isPending} onClick={() => mUpdate.mutate({ id: request.id, status: "IN_PROGRESS" })}>{t("actions.start")}</Button>
                      )}
                      {["OPEN", "IN_PROGRESS"].includes(request.status) && (
                        <>
                          <Button size="small" color="success" onClick={() => setClosing({ request, status: "DONE", note: "" })}>{t("actions.done")}</Button>
                          <Button size="small" color="inherit" onClick={() => setClosing({ request, status: "CANCELLED", note: "" })}>{t("actions.cancel")}</Button>
                        </>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
        {pagination && pagination.totalPages > 1 && <Box sx={{ p: 1.5 }}><Pager page={pagination.page} totalPages={pagination.totalPages} onChange={setPage} /></Box>}
      </Paper>

      <Dialog open={createOpen} onClose={() => !mCreate.isPending && setCreateOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>{t("create.title")}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <TextField select label={t("create.booking")} value={form.bookingId} onChange={(event) => setForm({ ...form, bookingId: Number(event.target.value) })} helperText={t("create.bookingHint")}>
              {staying.isLoading && <MenuItem disabled value="">{t("create.loading")}</MenuItem>}
              {(staying.data?.data ?? []).map((booking) => (
                <MenuItem key={booking.id} value={booking.id}>{t("roomName", { room: booking.room?.name ?? "" })} · {booking.guestName} · {booking.bookingCode}</MenuItem>
              ))}
            </TextField>
            <TextField select label={t("create.type")} value={form.type} onChange={(event) => setForm({ ...form, type: event.target.value as GuestRequestType })}>
              {GUEST_REQUEST_TYPES.map((value) => <MenuItem key={value} value={value}>{t(`type.${value}`)}</MenuItem>)}
            </TextField>
            <TextField label={t("create.content")} multiline minRows={3} value={form.content} inputProps={{ maxLength: 500 }} onChange={(event) => setForm({ ...form, content: event.target.value })} />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCreateOpen(false)} disabled={mCreate.isPending}>{t("actions.close")}</Button>
          <Button variant="contained" disabled={mCreate.isPending || !form.bookingId || !form.content.trim()} onClick={() => mCreate.mutate()}>{t("create.submit")}</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={Boolean(closing)} onClose={() => !mUpdate.isPending && setClosing(null)} fullWidth maxWidth="xs">
        <DialogTitle>{closing ? t(closing.status === "DONE" ? "close.doneTitle" : "close.cancelTitle", { code: closing.request.code }) : ""}</DialogTitle>
        <DialogContent>
          <Typography sx={{ fontSize: 14, mb: 1.5 }}>{closing?.request.content}</Typography>
          <TextField fullWidth multiline minRows={2} label={t("close.note")} value={closing?.note ?? ""} inputProps={{ maxLength: 255 }} onChange={(event) => closing && setClosing({ ...closing, note: event.target.value })} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setClosing(null)} disabled={mUpdate.isPending}>{t("actions.close")}</Button>
          <Button variant="contained" color={closing?.status === "DONE" ? "success" : "inherit"} disabled={mUpdate.isPending} onClick={() => closing && mUpdate.mutate({ id: closing.request.id, status: closing.status, note: closing.note })}>{t("close.confirm")}</Button>
        </DialogActions>
      </Dialog>

      <GlobalSnackbar alert={alert} closeSnackbar={closeSnackbar} />
    </>
  );
};

export default GuestRequestsPage;
