import { useState } from "react";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Chip,
  CircularProgress,
  IconButton,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import { EditOutlined, FileDownloadOutlined, LoginOutlined, LogoutOutlined } from "@mui/icons-material";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import dayjs from "dayjs";
import { useTranslation } from "react-i18next";
import { GlobalSnackbar } from "@components/index";
import useAuth from "@hooks/useAuth";
import useSnackbar from "@hooks/useSnackbar";
import StaffAttendanceService from "@services/staff/attendance.service";
import type { AttendanceCorrection, AttendanceRow } from "@constant/response/AttendanceResponse";
import CorrectDialog from "./components/CorrectDialog";
import { STATUS_STYLE, clockLabel, getErrorMessage, hhmm, initialsOf, shiftTime } from "./utils";

const hoursLabel = (hours: number | null, unit: string) => (hours === null ? "—" : `${hours.toLocaleString("vi-VN", { maximumFractionDigits: 2 })} ${unit}`);

const AttendancePage = () => {
  const { t } = useTranslation(["attendance", "common"]);
  const queryClient = useQueryClient();
  const { isManager } = useAuth();
  const manager = isManager();
  const { alert, showSuccess, showError, closeSnackbar } = useSnackbar();
  const [date, setDate] = useState(() => dayjs().format("YYYY-MM-DD"));
  const [editing, setEditing] = useState<AttendanceRow | null>(null);
  const [exporting, setExporting] = useState(false);

  const board = useQuery({ queryKey: ["attendance", "day", date], queryFn: () => StaffAttendanceService.day(date), enabled: manager });
  const mine = useQuery({ queryKey: ["attendance", "me"], queryFn: StaffAttendanceService.mine, retry: false });
  const refresh = () => queryClient.invalidateQueries({ queryKey: ["attendance"] });

  const clock = useMutation({
    mutationFn: (direction: "in" | "out") => (direction === "in" ? StaffAttendanceService.checkIn() : StaffAttendanceService.checkOut()),
    onSuccess: (_, direction) => { showSuccess(t(direction === "in" ? "messages.checkedIn" : "messages.checkedOut", { time: dayjs().format("HH:mm") })); refresh(); },
    onError: (e) => showError(getErrorMessage(e, t("messages.failed"))),
  });
  const correct = useMutation({
    mutationFn: ({ id, body }: { id: number; body: AttendanceCorrection }) => StaffAttendanceService.correct(id, body),
    onSuccess: () => { setEditing(null); showSuccess(t("messages.corrected")); refresh(); },
    onError: (e) => showError(getErrorMessage(e, t("messages.failed"))),
  });

  const exportMonth = async () => {
    const month = date.slice(0, 7);
    setExporting(true);
    try {
      const blob = await StaffAttendanceService.exportMonth(month);
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `bang-cong-${month.slice(5)}-${month.slice(0, 4)}.xlsx`;
      link.click();
      URL.revokeObjectURL(url);
      showSuccess(t("messages.exported", { month: dayjs(`${month}-01`).format("MM/YYYY") }));
    } catch (error) {
      showError(getErrorMessage(error, t("messages.failed")));
    } finally {
      setExporting(false);
    }
  };

  const my = mine.data;
  const myShift = my?.rows.find((row) => row.assignmentId === (my.canCheckOut ?? my.canCheckIn)) ?? my?.rows[0] ?? null;
  const isToday = date === dayjs().format("YYYY-MM-DD");
  const summary = board.data?.summary;
  const cards = summary ? [
    { label: t("cards.onShift"), value: summary.onShift, color: "#1D6FC2" },
    { label: t("cards.late"), value: summary.late, color: summary.late ? "#9A6518" : "#163B47" },
    { label: t("cards.missing"), value: summary.missing, color: summary.missing ? "#B42318" : "#163B47" },
    { label: t("cards.monthHours", { month: dayjs(date).format("M") }), value: summary.monthHours.toLocaleString("vi-VN", { maximumFractionDigits: 1 }), color: "#163B47" },
  ] : [];

  return (
    <Box sx={{ p: { xs: 2, md: 3 } }}>
      <Stack direction={{ xs: "column", md: "row" }} justifyContent="space-between" alignItems={{ md: "center" }} gap={2} sx={{ mb: 2.5 }}>
        <Box>
          <Typography sx={{ fontSize: 24, fontWeight: 700, color: "#163B47" }}>{t("title")}</Typography>
          <Typography sx={{ color: "#667085", fontSize: 13.5 }}>
            {isToday ? t("subtitleToday", { date: dayjs(date).format("DD/MM/YYYY") }) : t("subtitle", { date: dayjs(date).format("DD/MM/YYYY") })}
          </Typography>
        </Box>
        {manager && (
          <Stack direction="row" gap={1}>
            <TextField type="date" size="small" value={date} onChange={(e) => e.target.value && setDate(e.target.value)} />
            <Button variant="outlined" startIcon={<FileDownloadOutlined />} disabled={exporting} onClick={exportMonth}>{t("export")}</Button>
          </Stack>
        )}
      </Stack>

      {my && (
        <Paper variant="outlined" sx={{ borderRadius: "14px", p: 2, mb: 2.5, display: "flex", alignItems: "center", gap: 2, flexWrap: "wrap" }}>
          <Box sx={{ flex: 1, minWidth: 220 }}>
            <Typography sx={{ fontSize: 13, color: "#667085" }}>{t("mine.title")}</Typography>
            {myShift ? (
              <Typography sx={{ fontSize: 15, fontWeight: 600, color: "#1F2937" }}>
                {myShift.shift.name} {shiftTime(myShift.shift.startTime)}–{shiftTime(myShift.shift.endTime)}
                <Box component="span" sx={{ fontWeight: 400, color: "#475467" }}>
                  {" · "}{myShift.checkInAt ? t("mine.in", { time: hhmm(myShift.checkInAt) }) : t("mine.notIn")}
                  {myShift.checkOutAt ? ` · ${t("mine.out", { time: hhmm(myShift.checkOutAt) })}` : ""}
                </Box>
              </Typography>
            ) : (
              <Typography sx={{ fontSize: 15, color: "#475467" }}>{t("mine.noShift")}</Typography>
            )}
          </Box>
          {my.canCheckOut ? (
            <Button variant="contained" color="warning" startIcon={<LogoutOutlined />} disabled={clock.isPending} onClick={() => clock.mutate("out")}>{t("mine.checkOut")}</Button>
          ) : (
            <Button variant="contained" startIcon={<LoginOutlined />} disabled={!my.canCheckIn || clock.isPending} onClick={() => clock.mutate("in")}>{t("mine.checkIn")}</Button>
          )}
        </Paper>
      )}
      {mine.isError && !manager && <Alert severity="info" sx={{ mb: 2.5 }}>{getErrorMessage(mine.error, t("messages.failed"))}</Alert>}

      {manager && (
        <>
          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr 1fr", md: "repeat(4, 1fr)" }, gap: 2, mb: 2.5 }}>
            {cards.map((card) => (
              <Paper key={card.label} variant="outlined" sx={{ borderRadius: "14px", p: 2 }}>
                <Typography sx={{ fontSize: 13, color: "#667085" }}>{card.label}</Typography>
                <Typography sx={{ fontSize: 26, fontWeight: 700, color: card.color }}>{card.value}</Typography>
              </Paper>
            ))}
          </Box>

          <Paper variant="outlined" sx={{ borderRadius: "14px", overflow: "hidden" }}>
            <Typography sx={{ px: 2, py: 1.5, fontWeight: 700, color: "#163B47", borderBottom: "1px solid #E4E7EC" }}>
              {board.data?.rows.length ? [...new Set(board.data.rows.map((row) => row.shift.name))].join(" & ") : t("shifts")}
            </Typography>
            {board.isLoading && <Box sx={{ p: 5, textAlign: "center" }}><CircularProgress size={26} /></Box>}
            {board.isError && <Alert severity="error" sx={{ m: 2 }}>{getErrorMessage(board.error, t("messages.failed"))}</Alert>}
            {board.data && board.data.rows.length === 0 && <Typography sx={{ p: 5, textAlign: "center", color: "#667085" }}>{t("empty")}</Typography>}
            {board.data && board.data.rows.length > 0 && (
              <TableContainer>
                <Table size="small" sx={{ "& td, & th": { borderColor: "#F2F4F7" } }}>
                  <TableHead>
                    <TableRow sx={{ "& th": { color: "#667085", fontSize: 12.5, fontWeight: 600, py: 1.25 } }}>
                      <TableCell>{t("columns.staff")}</TableCell>
                      <TableCell>{t("columns.shift")}</TableCell>
                      <TableCell>{t("columns.in")}</TableCell>
                      <TableCell>{t("columns.out")}</TableCell>
                      <TableCell>{t("columns.hours")}</TableCell>
                      <TableCell>{t("columns.status")}</TableCell>
                      <TableCell width={48} />
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {board.data.rows.map((row) => {
                      const style = STATUS_STYLE[row.status];
                      const otherDay = row.workDate !== date;
                      return (
                        <TableRow key={row.assignmentId} hover>
                          <TableCell sx={{ py: 1.25 }}>
                            <Stack direction="row" alignItems="center" gap={1.25}>
                              <Avatar sx={{ width: 32, height: 32, fontSize: 12.5, bgcolor: "#EEF4F6", color: "#163B47" }}>{initialsOf(row.staff.fullName)}</Avatar>
                              <Box>
                                <Typography sx={{ fontSize: 14, fontWeight: 600, color: "#1F2937" }}>{row.staff.fullName}</Typography>
                                <Typography sx={{ fontSize: 12, color: "#667085" }}>{t(`roles.${row.staff.position}`, { ns: "common", defaultValue: row.staff.position })}</Typography>
                              </Box>
                            </Stack>
                          </TableCell>
                          <TableCell sx={{ fontSize: 13.5 }}>
                            {shiftTime(row.shift.startTime)}{otherDay ? ` (${dayjs(row.workDate).format("DD/MM")})` : ""}
                            <Typography component="span" sx={{ display: "block", fontSize: 12, color: "#667085" }}>{row.shift.name}</Typography>
                          </TableCell>
                          <TableCell sx={{ fontSize: 13.5 }}>{clockLabel(row.checkInAt, date)}</TableCell>
                          <TableCell sx={{ fontSize: 13.5 }}>{clockLabel(row.checkOutAt, date)}</TableCell>
                          <TableCell sx={{ fontSize: 13.5 }}>{hoursLabel(row.hours, t("hoursUnit"))}</TableCell>
                          <TableCell>
                            <Tooltip title={row.edited && row.note ? t("editedNote", { note: row.note }) : ""}>
                              <Chip size="small" label={row.status === "LATE" ? t("status.LATE", { minutes: row.lateMinutes }) : t(`status.${row.status}`)} sx={{ bgcolor: style.bg, color: style.fg, fontWeight: 600, fontSize: 12 }} />
                            </Tooltip>
                            {row.edited && <Typography component="span" sx={{ ml: 0.75, fontSize: 11.5, color: "#667085" }}>{t("edited")}</Typography>}
                          </TableCell>
                          <TableCell>
                            <IconButton size="small" aria-label={t("correct.title")} onClick={() => setEditing(row)}><EditOutlined sx={{ fontSize: 17 }} /></IconButton>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </Paper>
          <Typography sx={{ mt: 1.5, fontSize: 12.5, color: "#667085" }}>{t("footnote")}</Typography>
        </>
      )}

      <CorrectDialog row={editing} submitting={correct.isPending} onClose={() => setEditing(null)} onSubmit={(body) => editing && correct.mutate({ id: editing.assignmentId, body })} />
      <GlobalSnackbar alert={alert} closeSnackbar={closeSnackbar} />
    </Box>
  );
};

export default AttendancePage;
