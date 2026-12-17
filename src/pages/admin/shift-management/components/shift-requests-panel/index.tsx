import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import StaffShiftService, {
  ShiftRequestService,
  type ShiftRequestResponse,
  type ShiftRequestStatus,
} from "@services/staff/shift.service";
import type { ShiftResponse } from "@constant/response/ShiftResponse";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import dayjs from "dayjs";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import useAuth from "@hooks/useAuth";
import { apiErrorMessage } from "@utils/apiError";

interface Props {
  shiftDefinitions: ShiftResponse[];
  onNotify: (type: "success" | "error", message: string) => void;
}

const STATUS_COLORS: Record<ShiftRequestStatus, [string, string]> = {
  PENDING: ["#FFFAEB", "#B54708"],
  ACCEPTED: ["#EFF8FF", "#175CD3"],
  APPROVED: ["#ECFDF3", "#027A48"],
  REJECTED: ["#FEF3F2", "#B42318"],
  CANCELLED: ["#F2F4F7", "#667085"],
};

const fmtDate = (value?: string | null) => (value ? dayjs(value).format("DD/MM/YYYY") : "");
const shiftLabel = (shift?: ShiftResponse | null) =>
  shift ? `${shift.name} (${shift.startTime.slice(0, 5)}–${shift.endTime.slice(0, 5)})` : "";

type DialogKind = "REGISTER" | "SWAP" | null;

const ShiftRequestsPanel = ({ shiftDefinitions, onNotify }: Props) => {
  const { t } = useTranslation("schedules");
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const isManager = user?.roleName === "ADMIN" || user?.roleName === "MANAGER";
  const [dialog, setDialog] = useState<DialogKind>(null);
  const [register, setRegister] = useState({ shiftId: 0, workDate: dayjs().add(1, "day").format("YYYY-MM-DD"), note: "" });
  const [swap, setSwap] = useState({ assignmentId: 0, targetStaffId: 0, targetAssignmentId: 0, note: "" });

  const today = dayjs().format("YYYY-MM-DD");
  const until = dayjs().add(31, "day").format("YYYY-MM-DD");

  const requests = useQuery({ queryKey: ["shift-requests"], queryFn: () => ShiftRequestService.list() });
  const mySchedule = useQuery({
    queryKey: ["my-shift-list", today, until, "requests"],
    queryFn: () => StaffShiftService.getMySchedule({ startDate: today, endDate: until }),
  });
  const colleagues = useQuery({
    queryKey: ["shift-swap-colleagues"],
    queryFn: () => ShiftRequestService.colleagues(),
    enabled: dialog === "SWAP",
  });

  const myStaffId = Number(mySchedule.data?.[0]?.staff?.id ?? 0);
  const myAssignments = mySchedule.data?.[0]?.assignments ?? [];
  const selectedColleague = useMemo(
    () => colleagues.data?.find((row) => row.id === swap.targetStaffId),
    [colleagues.data, swap.targetStaffId],
  );

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ["shift-requests"] });
    queryClient.invalidateQueries({ queryKey: ["shift-list"] });
    queryClient.invalidateQueries({ queryKey: ["my-shift-list"] });
  };
  const onError = (error: unknown) => onNotify("error", apiErrorMessage(error, t("requests.failed")));

  const mCreate = useMutation({
    mutationFn: () =>
      dialog === "REGISTER"
        ? ShiftRequestService.create({ type: "REGISTER", shiftId: register.shiftId, workDate: register.workDate, note: register.note || undefined })
        : ShiftRequestService.create({
            type: "SWAP",
            assignmentId: swap.assignmentId,
            targetStaffId: swap.targetStaffId,
            targetAssignmentId: swap.targetAssignmentId || null,
            note: swap.note || undefined,
          }),
    onSuccess: () => {
      setDialog(null);
      refresh();
      onNotify("success", t("requests.created"));
    },
    onError,
  });
  const mAction = useMutation({
    mutationFn: ({ id, action }: { id: number; action: "accept" | "decline" | "cancel" | "approve" | "reject" }) => {
      if (action === "accept" || action === "decline") return ShiftRequestService.respond(id, action === "accept");
      if (action === "cancel") return ShiftRequestService.cancel(id);
      return ShiftRequestService.review(id, action === "approve");
    },
    onSuccess: () => {
      refresh();
      onNotify("success", t("requests.updated"));
    },
    onError,
  });

  const describe = (row: ShiftRequestResponse) =>
    row.type === "REGISTER"
      ? t("requests.registerLine", { name: row.requester.fullName, shift: shiftLabel(row.shift), date: fmtDate(row.workDate) })
      : t(row.targetAssignment ? "requests.exchangeLine" : "requests.giveLine", {
          name: row.requester.fullName,
          target: row.targetStaff?.fullName,
          shift: shiftLabel(row.assignment?.shift ?? row.shift),
          date: fmtDate(row.assignment?.workDate ?? row.workDate),
          targetShift: shiftLabel(row.targetAssignment?.shift),
          targetDate: fmtDate(row.targetAssignment?.workDate),
        });

  const actionsFor = (row: ShiftRequestResponse) => {
    const items: { key: "accept" | "decline" | "cancel" | "approve" | "reject"; color?: "error" | "primary" }[] = [];
    const open = row.status === "PENDING" || row.status === "ACCEPTED";
    if (row.type === "SWAP" && row.status === "PENDING" && row.targetStaff?.id === myStaffId) items.push({ key: "accept", color: "primary" }, { key: "decline", color: "error" });
    if (isManager && ((row.type === "REGISTER" && row.status === "PENDING") || (row.type === "SWAP" && row.status === "ACCEPTED")))
      items.push({ key: "approve", color: "primary" }, { key: "reject", color: "error" });
    if (open && row.requester.id === myStaffId) items.push({ key: "cancel" });
    return items;
  };

  const rows = requests.data ?? [];
  const canSubmit =
    dialog === "REGISTER"
      ? register.shiftId > 0 && Boolean(register.workDate)
      : swap.assignmentId > 0 && swap.targetStaffId > 0;

  return (
    <Paper variant="outlined" sx={{ mt: 2.5, p: { xs: 2, md: 2.5 }, borderRadius: "12px", borderColor: "#E4E7EC" }}>
      <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" alignItems={{ sm: "center" }} gap={1.5}>
        <Box>
          <Typography component="h2" sx={{ color: "#163B47", fontSize: 16, fontWeight: 700 }}>{t("requests.title")}</Typography>
          <Typography sx={{ color: "#667085", fontSize: 12.5 }}>{t("requests.subtitle")}</Typography>
        </Box>
        <Stack direction="row" gap={1}>
          <Button variant="outlined" size="small" onClick={() => setDialog("REGISTER")} sx={{ borderRadius: "8px" }}>{t("requests.register")}</Button>
          <Button variant="outlined" size="small" disabled={!myAssignments.length} onClick={() => setDialog("SWAP")} sx={{ borderRadius: "8px" }}>{t("requests.swap")}</Button>
        </Stack>
      </Stack>

      <Stack spacing={1} sx={{ mt: 2 }}>
        {!rows.length && <Typography sx={{ color: "#667085", fontSize: 13 }}>{t("requests.empty")}</Typography>}
        {rows.map((row) => {
          const [bg, fg] = STATUS_COLORS[row.status];
          return (
            <Stack key={row.id} direction={{ xs: "column", md: "row" }} gap={1} justifyContent="space-between" alignItems={{ md: "center" }}
              sx={{ p: 1.25, border: "1px solid #EAECF0", borderRadius: "10px" }}>
              <Box sx={{ minWidth: 0 }}>
                <Stack direction="row" gap={1} alignItems="center">
                  <Chip size="small" label={t(`requests.status.${row.status}`)} sx={{ bgcolor: bg, color: fg, fontWeight: 600, height: 22 }} />
                  <Typography sx={{ fontSize: 13.5, color: "#344054" }}>{describe(row)}</Typography>
                </Stack>
                {(row.note || row.reviewNote) && (
                  <Typography sx={{ mt: 0.5, fontSize: 12.5, color: "#667085" }}>
                    {[row.note, row.reviewNote].filter(Boolean).join(" · ")}
                  </Typography>
                )}
              </Box>
              <Stack direction="row" gap={0.75} flexShrink={0}>
                {actionsFor(row).map((action) => (
                  <Button key={action.key} size="small" variant={action.color === "primary" ? "contained" : "text"} color={action.color ?? "inherit"}
                    disabled={mAction.isPending} onClick={() => mAction.mutate({ id: row.id, action: action.key })}>
                    {t(`requests.actions.${action.key}`)}
                  </Button>
                ))}
              </Stack>
            </Stack>
          );
        })}
      </Stack>

      <Dialog open={dialog !== null} onClose={() => setDialog(null)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontSize: 17, fontWeight: 700 }}>
          {dialog === "SWAP" ? t("requests.swapTitle") : t("requests.registerTitle")}
        </DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            {dialog === "REGISTER" && (
              <>
                <TextField select size="small" label={t("requests.shift")} value={register.shiftId || ""}
                  onChange={(e) => setRegister({ ...register, shiftId: Number(e.target.value) })}>
                  {shiftDefinitions.map((shift) => <MenuItem key={shift.id} value={shift.id}>{shiftLabel(shift)}</MenuItem>)}
                </TextField>
                <TextField type="date" size="small" label={t("requests.date")} InputLabelProps={{ shrink: true }}
                  inputProps={{ min: today }} value={register.workDate}
                  onChange={(e) => setRegister({ ...register, workDate: e.target.value })} />
                <TextField size="small" label={t("requests.note")} value={register.note} inputProps={{ maxLength: 255 }}
                  onChange={(e) => setRegister({ ...register, note: e.target.value })} />
              </>
            )}
            {dialog === "SWAP" && (
              <>
                <TextField select size="small" label={t("requests.myShift")} value={swap.assignmentId || ""}
                  onChange={(e) => setSwap({ ...swap, assignmentId: Number(e.target.value) })}>
                  {myAssignments.map((a) => <MenuItem key={a.id} value={a.id}>{`${fmtDate(a.workDate)} · ${shiftLabel(a.shift)}`}</MenuItem>)}
                </TextField>
                <TextField select size="small" label={t("requests.colleague")} value={swap.targetStaffId || ""}
                  onChange={(e) => setSwap({ ...swap, targetStaffId: Number(e.target.value), targetAssignmentId: 0 })}>
                  {(colleagues.data ?? []).map((c) => <MenuItem key={c.id} value={c.id}>{c.fullName}</MenuItem>)}
                </TextField>
                <TextField select size="small" label={t("requests.exchangeFor")} value={swap.targetAssignmentId}
                  disabled={!selectedColleague} onChange={(e) => setSwap({ ...swap, targetAssignmentId: Number(e.target.value) })}>
                  <MenuItem value={0}>{t("requests.giveAway")}</MenuItem>
                  {(selectedColleague?.assignments ?? []).map((a) => (
                    <MenuItem key={a.id} value={a.id}>{`${fmtDate(a.workDate)} · ${shiftLabel(a.shift)}`}</MenuItem>
                  ))}
                </TextField>
                <TextField size="small" label={t("requests.note")} value={swap.note} inputProps={{ maxLength: 255 }}
                  onChange={(e) => setSwap({ ...swap, note: e.target.value })} />
              </>
            )}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialog(null)} disabled={mCreate.isPending}>{t("requests.cancelDialog")}</Button>
          <Button variant="contained" disabled={!canSubmit || mCreate.isPending} onClick={() => mCreate.mutate()}>{t("requests.submit")}</Button>
        </DialogActions>
      </Dialog>
    </Paper>
  );
};

export default ShiftRequestsPanel;
