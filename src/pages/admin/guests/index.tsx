import { useState } from "react";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Chip,
  CircularProgress,
  InputAdornment,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import { Add, FileDownloadOutlined, Search } from "@mui/icons-material";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import dayjs from "dayjs";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { GlobalSnackbar, Pager } from "@components/index";
import useSnackbar from "@hooks/useSnackbar";
import StaffGuestService, { type GuestListParams } from "@services/staff/guest.service";
import type { Guest, GuestRequest, GuestSegment } from "@constant/response/GuestResponse";
import GuestFormDialog from "./components/GuestFormDialog";
import GuestTags from "./components/GuestTags";
import { getErrorMessage, initialsOf, shortVnd } from "./utils";

const SEGMENTS: GuestSegment[] = ["ALL", "IN_HOUSE", "RETURNING", "VIP", "CORPORATE", "BLACKLIST"];

const GuestsPage = () => {
  const { t } = useTranslation(["guests", "common"]);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { alert, showSuccess, showError, closeSnackbar } = useSnackbar();
  const [segment, setSegment] = useState<GuestSegment>("ALL");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(false);
  const [exporting, setExporting] = useState(false);

  const params: GuestListParams = { page, limit: 15, segment, ...(q.trim() ? { q: q.trim() } : {}) };
  const list = useQuery({ queryKey: ["guests", params], queryFn: () => StaffGuestService.list(params) });
  const summary = useQuery({ queryKey: ["guests", "summary"], queryFn: StaffGuestService.summary });

  const mCreate = useMutation({
    mutationFn: (body: GuestRequest) => StaffGuestService.create(body),
    onSuccess: (guest) => {
      setFormOpen(false);
      queryClient.invalidateQueries({ queryKey: ["guests"] });
      showSuccess(t("messages.created", { name: guest.fullName }));
      navigate(`/manager/guests/${guest.id}`);
    },
    onError: (error) => showError(getErrorMessage(error, t("messages.failed"))),
  });

  const exportList = async () => {
    setExporting(true);
    try {
      const blob = await StaffGuestService.exportCsv({ segment, ...(q.trim() ? { q: q.trim() } : {}) });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `khach-hang-${dayjs().format("YYYYMMDD")}.csv`;
      link.click();
      URL.revokeObjectURL(url);
      showSuccess(t("messages.exported"));
    } catch (error) {
      showError(getErrorMessage(error, t("messages.failed")));
    } finally {
      setExporting(false);
    }
  };

  const s = summary.data;
  const cards = [
    { label: t("cards.total"), value: s?.total.toLocaleString("vi-VN") },
    { label: t("cards.returning"), value: s ? `${s.returningRate.toLocaleString("vi-VN")}%` : undefined },
    { label: t("cards.newThisMonth"), value: s?.newThisMonth.toLocaleString("vi-VN") },
    { label: t("cards.inHouse"), value: s?.inHouse.toLocaleString("vi-VN") },
  ];

  const latestLabel = (guest: Guest) => {
    const { latest } = guest.stats;
    if (latest.type === "IN_HOUSE") return { text: t("latest.inHouse", { room: latest.room ?? "—" }), color: "#246548" };
    if (latest.type === "ARRIVING") {
      const today = dayjs().isSame(latest.date, "day");
      return { text: today ? t("latest.arrivingToday") : t("latest.arriving", { date: dayjs(latest.date).format("DD/MM") }), color: "#1D6FC2" };
    }
    if (latest.type === "LAST_STAY") return { text: dayjs(latest.date).format(dayjs().isSame(latest.date, "year") ? "DD/MM/YYYY" : "MM/YYYY"), color: "#475467" };
    return { text: "—", color: "#98A2B3" };
  };

  const guests = list.data?.data ?? [];
  const pagination = list.data?.pagination;

  return (
    <>
      <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" gap={2} sx={{ mb: 2.5 }}>
        <Box>
          <Typography component="h1" sx={{ color: "#163B47", fontSize: { xs: 26, md: 29 }, fontWeight: 700 }}>{t("title")}</Typography>
          <Typography sx={{ mt: 0.5, color: "#667085", fontSize: 13.5 }}>{t("subtitle")}</Typography>
        </Box>
        <Stack direction="row" gap={1} sx={{ alignSelf: { sm: "center" } }}>
          <Button variant="outlined" startIcon={<FileDownloadOutlined />} onClick={exportList} disabled={exporting} sx={{ borderRadius: "8px" }}>{t("export")}</Button>
          <Button variant="contained" startIcon={<Add />} onClick={() => setFormOpen(true)} sx={{ borderRadius: "8px" }}>{t("add")}</Button>
        </Stack>
      </Stack>

      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr 1fr", md: "repeat(4, 1fr)" }, gap: 2, mb: 2.5 }}>
        {cards.map((card) => (
          <Paper key={card.label} variant="outlined" sx={{ p: 2, borderRadius: "12px", borderColor: "#E4E7EC" }}>
            <Typography sx={{ fontSize: 12.5, color: "#667085", fontWeight: 600 }}>{card.label}</Typography>
            <Typography sx={{ mt: 0.5, fontSize: 26, fontWeight: 700, color: "#163B47" }}>{card.value ?? "—"}</Typography>
          </Paper>
        ))}
      </Box>

      <Paper variant="outlined" sx={{ borderRadius: "12px", borderColor: "#E4E7EC" }}>
        <Stack direction={{ xs: "column", md: "row" }} justifyContent="space-between" gap={1.5} sx={{ p: 1.5, borderBottom: "1px solid #E4E7EC" }}>
          <Stack direction="row" gap={1} flexWrap="wrap">
            {SEGMENTS.map((key) => {
              const count = s?.segments[key];
              const active = segment === key;
              return (
                <Chip
                  key={key}
                  label={key === "ALL" || count == null ? t(`segments.${key}`) : `${t(`segments.${key}`)} ${count}`}
                  onClick={() => { setSegment(key); setPage(1); }}
                  color={active ? "primary" : "default"}
                  variant={active ? "filled" : "outlined"}
                />
              );
            })}
          </Stack>
          <TextField
            size="small"
            value={q}
            onChange={(e) => { setQ(e.target.value); setPage(1); }}
            placeholder={t("search")}
            sx={{ minWidth: { md: 280 } }}
            slotProps={{ input: { startAdornment: <InputAdornment position="start"><Search fontSize="small" /></InputAdornment> } }}
          />
        </Stack>
        {list.isLoading && <Stack alignItems="center" py={6}><CircularProgress size={26} /></Stack>}
        {list.isError && <Alert severity="error" sx={{ m: 2 }}>{t("messages.loadFailed")}</Alert>}
        {list.data && (
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  {["guest", "tags", "stays", "nights", "spend", "latest"].map((key) => (
                    <TableCell key={key} align={["stays", "nights", "spend"].includes(key) ? "right" : "left"} sx={{ fontSize: 12.5, color: "#667085", fontWeight: 700 }}>
                      {t(`table.${key}`)}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {guests.length === 0 && (
                  <TableRow><TableCell colSpan={6} sx={{ py: 4, textAlign: "center", color: "#667085" }}>{t("table.empty")}</TableCell></TableRow>
                )}
                {guests.map((guest) => {
                  const latest = latestLabel(guest);
                  return (
                    <TableRow key={guest.id} hover onClick={() => navigate(`/manager/guests/${guest.id}`)} sx={{ cursor: "pointer" }}>
                      <TableCell>
                        <Stack direction="row" gap={1.25} alignItems="center">
                          <Avatar sx={{ width: 34, height: 34, fontSize: 13, fontWeight: 700, bgcolor: "#E6F0F3", color: "#163B47" }}>{initialsOf(guest.fullName)}</Avatar>
                          <Box sx={{ minWidth: 0 }}>
                            <Typography sx={{ fontSize: 13.5, fontWeight: 600 }}>{guest.fullName}</Typography>
                            <Typography noWrap sx={{ fontSize: 12, color: "#667085" }}>{[guest.phone, guest.email].filter(Boolean).join(" · ")}</Typography>
                          </Box>
                        </Stack>
                      </TableCell>
                      <TableCell><GuestTags guest={guest} /></TableCell>
                      <TableCell align="right">{guest.stats.stays}</TableCell>
                      <TableCell align="right">{guest.stats.nights}</TableCell>
                      <TableCell align="right" sx={{ whiteSpace: "nowrap", fontWeight: 600 }}>{shortVnd(guest.stats.totalSpend)}</TableCell>
                      <TableCell sx={{ whiteSpace: "nowrap", color: latest.color, fontSize: 13 }}>{latest.text}</TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        )}
        {pagination && pagination.totalPages > 1 && (
          <Box sx={{ p: 1.5 }}><Pager page={pagination.page} totalPages={pagination.totalPages} onChange={setPage} /></Box>
        )}
      </Paper>
      <Typography sx={{ mt: 1.5, fontSize: 12.5, color: "#667085" }}>{t("footnote")}</Typography>

      <GuestFormDialog open={formOpen} submitting={mCreate.isPending} onClose={() => setFormOpen(false)} onSubmit={(body) => mCreate.mutate(body)} />
      <GlobalSnackbar alert={alert} closeSnackbar={closeSnackbar} />
    </>
  );
};

export default GuestsPage;
