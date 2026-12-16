import { useState } from "react";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Chip,
  CircularProgress,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import { Add, ArrowBack, EditOutlined } from "@mui/icons-material";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import dayjs from "dayjs";
import { useTranslation } from "react-i18next";
import { useNavigate, useParams } from "react-router-dom";
import { GlobalSnackbar } from "@components/index";
import useSnackbar from "@hooks/useSnackbar";
import StaffGuestService from "@services/staff/guest.service";
import type { GuestRequest } from "@constant/response/GuestResponse";
import GuestFormDialog from "../guests/components/GuestFormDialog";
import GuestTags from "../guests/components/GuestTags";
import { getErrorMessage, initialsOf, shortVnd } from "../guests/utils";

const STATUS_STYLE: Record<string, { bg: string; fg: string }> = {
  CHECKED_IN: { bg: "#EAF6F0", fg: "#246548" },
  OVERDUE: { bg: "#FEF3F2", fg: "#B42318" },
  CHECKED_OUT: { bg: "#F2F4F7", fg: "#475467" },
  CONFIRMED: { bg: "#EAF4FF", fg: "#1D6FC2" },
  PENDING: { bg: "#FFF5E5", fg: "#9A6518" },
  CANCELLED: { bg: "#F2F4F7", fg: "#98A2B3" },
  NO_SHOW: { bg: "#F2F4F7", fg: "#98A2B3" },
};

/** "048 •••• ••12": keep the first three and last two characters of an id number. */
const maskId = (value: string) => {
  const compact = value.replace(/\s/g, "");
  if (compact.length <= 5) return compact;
  return `${compact.slice(0, 3)} •••• ••${compact.slice(-2)}`;
};

const InfoRow = ({ label, value }: { label: string; value: React.ReactNode }) => (
  <Box sx={{ py: 1, borderBottom: "1px solid #F2F4F7", "&:last-of-type": { borderBottom: 0 } }}>
    <Typography sx={{ fontSize: 12, color: "#667085" }}>{label}</Typography>
    <Box sx={{ fontSize: 13.5, color: "#1D2939", mt: 0.25 }}>{value || "—"}</Box>
  </Box>
);

const GuestDetailPage = () => {
  const { t } = useTranslation(["guests", "bookings", "common"]);
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { alert, showSuccess, showError, closeSnackbar } = useSnackbar();
  const [editing, setEditing] = useState(false);

  const detail = useQuery({ queryKey: ["guests", "detail", id], queryFn: () => StaffGuestService.detail(id!), enabled: Boolean(id) });
  const mUpdate = useMutation({
    mutationFn: (body: GuestRequest) => StaffGuestService.update(Number(id), body),
    onSuccess: () => {
      setEditing(false);
      queryClient.invalidateQueries({ queryKey: ["guests"] });
      showSuccess(t("messages.updated"));
    },
    onError: (error) => showError(getErrorMessage(error, t("messages.failed"))),
  });

  if (detail.isLoading) return <Stack alignItems="center" py={8}><CircularProgress size={28} /></Stack>;
  if (detail.isError || !detail.data) return <Alert severity="error">{t("messages.loadFailed")}</Alert>;

  const guest = detail.data;
  const { stats } = guest;
  const cards = [
    { label: t("detail.cards.stays"), value: stats.stays, hint: stats.firstStayAt ? t("detail.cards.since", { date: dayjs(stats.firstStayAt).format("MM/YYYY") }) : "—" },
    { label: t("detail.cards.spend"), value: shortVnd(stats.totalSpend), hint: t("detail.cards.average", { value: shortVnd(stats.averageSpend) }) },
    { label: t("detail.cards.nights"), value: stats.nights, hint: stats.lastStayAt ? t("detail.cards.last", { date: dayjs(stats.lastStayAt).format("DD/MM/YYYY") }) : "—" },
    {
      label: t("detail.cards.rating"),
      value: stats.averageRating != null ? `${stats.averageRating.toLocaleString("vi-VN")} ★` : "—",
      hint: t("detail.cards.reviews", { count: stats.reviewCount }),
    },
  ];
  const noteLines = (guest.note ?? "").split(/\n+/).map((line) => line.replace(/^[•\-\s]+/, "").trim()).filter(Boolean);

  return (
    <>
      <Button startIcon={<ArrowBack />} onClick={() => navigate("/manager/guests")} sx={{ mb: 1.5, color: "#475467" }}>{t("title")}</Button>
      <Stack direction={{ xs: "column", md: "row" }} justifyContent="space-between" gap={2} sx={{ mb: 2.5 }}>
        <Stack direction="row" gap={1.75} alignItems="center">
          <Avatar sx={{ width: 52, height: 52, fontSize: 18, fontWeight: 700, bgcolor: "#E6F0F3", color: "#163B47" }}>{initialsOf(guest.fullName)}</Avatar>
          <Box>
            <Stack direction="row" gap={1} alignItems="center" flexWrap="wrap">
              <Typography component="h1" sx={{ color: "#163B47", fontSize: { xs: 24, md: 27 }, fontWeight: 700 }}>{guest.fullName}</Typography>
              <GuestTags guest={guest} />
            </Stack>
            <Typography sx={{ color: "#667085", fontSize: 13.5 }}>{[guest.phone, guest.email, guest.address].filter(Boolean).join(" · ")}</Typography>
          </Box>
        </Stack>
        <Stack direction="row" gap={1} sx={{ alignSelf: { md: "center" } }}>
          <Button variant="outlined" startIcon={<EditOutlined />} onClick={() => setEditing(true)} sx={{ borderRadius: "8px" }}>{t("detail.edit")}</Button>
          <Button
            variant="contained"
            startIcon={<Add />}
            disabled={guest.tags.includes("BLACKLIST")}
            onClick={() => navigate("/manager/bookings", { state: { create: { guest: { name: guest.fullName, phone: guest.phone } } } })}
            sx={{ borderRadius: "8px" }}
          >
            {t("detail.newBooking")}
          </Button>
        </Stack>
      </Stack>

      {guest.tags.includes("BLACKLIST") && <Alert severity="error" sx={{ mb: 2 }}>{t("detail.blacklisted")}</Alert>}

      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr 1fr", md: "repeat(4, 1fr)" }, gap: 2, mb: 2.5 }}>
        {cards.map((card) => (
          <Paper key={card.label} variant="outlined" sx={{ p: 2, borderRadius: "12px", borderColor: "#E4E7EC" }}>
            <Typography sx={{ fontSize: 12.5, color: "#667085", fontWeight: 600 }}>{card.label}</Typography>
            <Typography sx={{ mt: 0.5, fontSize: 24, fontWeight: 700, color: "#163B47" }}>{card.value}</Typography>
            <Typography noWrap sx={{ fontSize: 12.5, color: "#667085" }}>{card.hint}</Typography>
          </Paper>
        ))}
      </Box>

      <Stack direction={{ xs: "column", lg: "row" }} gap={2.5} alignItems="flex-start">
        <Stack gap={2.5} sx={{ flex: 1, minWidth: 0, width: "100%" }}>
          <Paper variant="outlined" sx={{ borderRadius: "12px", borderColor: "#E4E7EC" }}>
            <Typography sx={{ p: 2, pb: 1, fontSize: 15, fontWeight: 700, color: "#163B47" }}>{t("detail.history")}</Typography>
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    {["code", "dates", "room", "total", "status"].map((key) => (
                      <TableCell key={key} align={key === "total" ? "right" : "left"} sx={{ fontSize: 12.5, color: "#667085", fontWeight: 700 }}>{t(`detail.table.${key}`)}</TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {guest.bookings.length === 0 && (
                    <TableRow><TableCell colSpan={5} sx={{ py: 3, textAlign: "center", color: "#667085" }}>{t("detail.noBookings")}</TableCell></TableRow>
                  )}
                  {guest.bookings.map((booking) => {
                    const style = STATUS_STYLE[booking.status] ?? STATUS_STYLE.PENDING;
                    return (
                      <TableRow key={booking.id} hover sx={{ cursor: "pointer" }} onClick={() => navigate("/manager/bookings", { state: { bookingId: String(booking.id) } })}>
                        <TableCell sx={{ fontWeight: 600, whiteSpace: "nowrap" }}>{booking.bookingCode}</TableCell>
                        <TableCell sx={{ whiteSpace: "nowrap" }}>{dayjs(booking.checkInDate).format("DD/MM")} → {dayjs(booking.checkOutDate).format("DD/MM/YYYY")}</TableCell>
                        <TableCell>{[booking.room?.name, booking.room?.roomType].filter(Boolean).join(" · ") || "—"}</TableCell>
                        <TableCell align="right" sx={{ whiteSpace: "nowrap" }}>{booking.total.toLocaleString("vi-VN")} ₫</TableCell>
                        <TableCell>
                          <Chip size="small" label={t(`status.${booking.status}`, { ns: "bookings", defaultValue: booking.status })} sx={{ bgcolor: style.bg, color: style.fg, fontWeight: 600 }} />
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>

          <Paper variant="outlined" sx={{ p: 2, borderRadius: "12px", borderColor: "#E4E7EC" }}>
            <Typography sx={{ fontSize: 15, fontWeight: 700, color: "#163B47", mb: 1 }}>{t("detail.reviews")}</Typography>
            {guest.reviews.length === 0 && <Typography sx={{ fontSize: 13, color: "#667085" }}>{t("detail.noReviews")}</Typography>}
            <Stack gap={1.5}>
              {guest.reviews.map((review) => (
                <Box key={review.bookingCode}>
                  <Typography sx={{ fontSize: 13, color: "#9A6518" }}>
                    {"★".repeat(review.overall)}{"☆".repeat(Math.max(0, 5 - review.overall))}
                    <Box component="span" sx={{ color: "#667085" }}> · {dayjs(review.createdAt).format("DD/MM/YYYY")}</Box>
                  </Typography>
                  {review.comment && <Typography sx={{ fontSize: 13.5, mt: 0.25 }}>{review.comment}</Typography>}
                </Box>
              ))}
            </Stack>
          </Paper>
        </Stack>

        <Stack gap={2.5} sx={{ width: { xs: "100%", lg: 340 }, flexShrink: 0 }}>
          <Paper variant="outlined" sx={{ p: 2, borderRadius: "12px", borderColor: "#E4E7EC" }}>
            <Typography sx={{ fontSize: 15, fontWeight: 700, color: "#163B47", mb: 0.5 }}>{t("detail.info")}</Typography>
            <InfoRow label={t("detail.idPaper")} value={guest.idNumber ? `${t(`idType.${guest.idType ?? "CCCD"}`)} ${maskId(guest.idNumber)}` : null} />
            <InfoRow label={t("form.dob")} value={guest.dob ? dayjs(guest.dob).format("DD/MM/YYYY") : null} />
            <InfoRow label={t("form.nationality")} value={guest.nationality} />
            <InfoRow label={t("detail.source")} value={guest.preferredSource ? t(`source.${guest.preferredSource}`) : null} />
          </Paper>
          <Paper variant="outlined" sx={{ p: 2, borderRadius: "12px", borderColor: "#E4E7EC" }}>
            <Typography sx={{ fontSize: 15, fontWeight: 700, color: "#163B47", mb: 1 }}>{t("detail.notes")}</Typography>
            {noteLines.length === 0 && <Typography sx={{ fontSize: 13, color: "#667085" }}>{t("detail.noNotes")}</Typography>}
            <Box component="ul" sx={{ m: 0, pl: 2.25, listStyleType: "disc", "& li": { display: "list-item" } }}>
              {noteLines.map((line) => <Typography component="li" key={line} sx={{ fontSize: 13.5, mb: 0.5 }}>{line}</Typography>)}
            </Box>
          </Paper>
        </Stack>
      </Stack>

      <GuestFormDialog open={editing} guest={guest} submitting={mUpdate.isPending} onClose={() => setEditing(false)} onSubmit={(body) => mUpdate.mutate(body)} />
      <GlobalSnackbar alert={alert} closeSnackbar={closeSnackbar} />
    </>
  );
};

export default GuestDetailPage;
