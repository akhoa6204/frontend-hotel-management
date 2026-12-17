import { useState } from "react";
import { Link as RouterLink } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  InputAdornment,
  Link,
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
  TextField,
  Typography,
} from "@mui/material";
import { Add, ReceiptLongOutlined, UndoOutlined } from "@mui/icons-material";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import dayjs from "dayjs";
import { useTranslation } from "react-i18next";
import { GlobalSnackbar } from "@components/index";
import useSnackbar from "@hooks/useSnackbar";
import StaffCashierService from "@services/staff/cashier.service";
import StaffSettingService from "@services/staff/setting.service";
import type { CashierTransaction, CashierTransactionState, EInvoiceRequest } from "@constant/response/CashierResponse";
import ReceiptDialog, { type ReceiptInput } from "./components/ReceiptDialog";
import RefundDialog, { type RefundInput } from "./components/RefundDialog";
import EInvoiceDialog from "./components/EInvoiceDialog";

const STATE_STYLE: Record<CashierTransactionState, { bg: string; fg: string }> = {
  PAID: { bg: "#EAF6F0", fg: "#246548" },
  DEPOSIT: { bg: "#EAF4FF", fg: "#1D6FC2" },
  PENDING: { bg: "#FFF5E5", fg: "#9A6518" },
  AWAITING_RECONCILIATION: { bg: "#FFF5E5", fg: "#9A6518" },
  FAILED: { bg: "#F2F4F7", fg: "#98A2B3" },
  REFUNDED: { bg: "#FEF3F2", fg: "#B42318" },
  REFUND_PENDING: { bg: "#FEF3F2", fg: "#B42318" },
};

const shortVnd = (value: number) =>
  value >= 1_000_000 ? `${(value / 1_000_000).toLocaleString("vi-VN", { maximumFractionDigits: 1 })} tr ₫` : `${value.toLocaleString("vi-VN")} ₫`;
const vnd = (value: number) => `${value.toLocaleString("vi-VN")} ₫`;

const getErrorMessage = (error: unknown, fallback: string) => {
  const candidate = error as { message?: string; response?: { data?: { message?: string } } } | null;
  return candidate?.response?.data?.message || candidate?.message || fallback;
};

type TabKey = "PAYMENTS" | "REFUNDS";

const CashierPage = () => {
  const { t } = useTranslation(["cashier", "common"]);
  const queryClient = useQueryClient();
  const { alert, showSuccess, showError, closeSnackbar } = useSnackbar();
  const [date, setDate] = useState(dayjs().format("YYYY-MM-DD"));
  const [tab, setTab] = useState<TabKey>("PAYMENTS");
  const [receipt, setReceipt] = useState<{ open: boolean; query?: string }>({ open: false });
  const [refundOpen, setRefundOpen] = useState(false);
  const [eInvoiceOpen, setEInvoiceOpen] = useState(false);
  const [counted, setCounted] = useState("");
  const [note, setNote] = useState("");

  const day = useQuery({ queryKey: ["cashier", date], queryFn: () => StaffCashierService.day(date) });
  const settings = useQuery({ queryKey: ["settings"], queryFn: StaffSettingService.getAll, staleTime: 60_000 });
  const refresh = () => queryClient.invalidateQueries({ queryKey: ["cashier"] });

  const mReceipt = useMutation({
    mutationFn: (input: ReceiptInput) =>
      StaffCashierService.collect({ invoiceId: input.booking.invoiceId, amount: input.amount, method: input.method, type: input.type }),
    onSuccess: (result, input) => {
      setReceipt({ open: false });
      refresh();
      showSuccess(
        result.confirmed
          ? t("messages.collected", { amount: vnd(input.amount), method: t(`methods.${input.method}`), code: input.booking.bookingCode })
          : t("messages.awaitingTransfer", { amount: vnd(input.amount), code: input.booking.bookingCode }),
      );
    },
    onError: (error) => showError(getErrorMessage(error, t("messages.failed"))),
  });
  const mRefund = useMutation({
    mutationFn: ({ input }: { input: RefundInput; guest: string }) =>
      StaffCashierService.refund(input.paymentId, { amount: input.amount, method: input.method, reason: input.reason }),
    onSuccess: (_, { input, guest }) => {
      setRefundOpen(false);
      refresh();
      showSuccess(t("messages.refunded", { amount: vnd(input.amount), guest }));
    },
    onError: (error) => showError(getErrorMessage(error, t("messages.failed"))),
  });
  const mRefundStatus = useMutation({
    mutationFn: ({ id, status }: { id: number; status: "SUCCESS" | "FAILED" }) =>
      StaffCashierService.setRefundStatus(id, status),
    onSuccess: (_, { status }) => {
      refresh();
      showSuccess(t(status === "SUCCESS" ? "messages.refundCompleted" : "messages.refundFailed"));
    },
    onError: (error) => showError(getErrorMessage(error, t("messages.failed"))),
  });
  const mEInvoice = useMutation({
    mutationFn: (body: EInvoiceRequest) => StaffCashierService.issueEInvoice(body),
    onSuccess: (invoice) => {
      setEInvoiceOpen(false);
      showSuccess(t("messages.eInvoice", { number: invoice.number, series: invoice.series }));
    },
    onError: (error) => showError(getErrorMessage(error, t("messages.failed"))),
  });
  const mClose = useMutation({
    mutationFn: () => StaffCashierService.closeShift({ date, countedCash: Number(counted.replace(/\D/g, "")), note: note.trim() || null }),
    onSuccess: (close) => {
      refresh();
      setCounted("");
      setNote("");
      showSuccess(close.difference === 0 ? t("messages.closed") : t("messages.closedWithDiff", { diff: vnd(close.difference) }));
    },
    onError: (error) => showError(getErrorMessage(error, t("messages.failed"))),
  });

  const d = day.data;
  const cards = d
    ? [
        { label: t("cards.collected"), value: shortVnd(d.collected.amount), hint: t("cards.transactions", { count: d.collected.count }) },
        { label: t("methods.TRANSFER"), value: shortVnd(d.byMethod.TRANSFER.amount), hint: d.byMethod.TRANSFER.pending ? t("cards.pending", { count: d.byMethod.TRANSFER.pending }) : t("cards.transactions", { count: d.byMethod.TRANSFER.count }) },
        { label: t("methods.CARD"), value: shortVnd(d.byMethod.CARD.amount), hint: t("cards.transactions", { count: d.byMethod.CARD.count }) },
        { label: t("methods.CASH"), value: shortVnd(d.byMethod.CASH.amount), hint: t("cards.transactions", { count: d.byMethod.CASH.count }) },
        { label: t("cards.outstanding"), value: shortVnd(d.outstanding.amount), hint: t("cards.debts", { count: d.outstanding.count }), warn: d.outstanding.amount > 0 },
      ]
    : [];

  const rows: CashierTransaction[] = (d?.transactions ?? []).filter((row) => (tab === "REFUNDS" ? row.type === "REFUND" : row.type !== "REFUND"));
  const countedValue = Number(counted.replace(/\D/g, ""));
  const diff = counted ? countedValue - (d?.drawer.expectedCash ?? 0) : 0;
  const needsNote = counted !== "" && Math.abs(diff) > (d?.allowedCashVariance ?? 0);
  const isToday = date === dayjs().format("YYYY-MM-DD");

  return (
    <>
      <Stack direction={{ xs: "column", md: "row" }} justifyContent="space-between" gap={2} sx={{ mb: 2.5 }}>
        <Box>
          <Typography component="h1" sx={{ color: "#163B47", fontSize: { xs: 26, md: 29 }, fontWeight: 700 }}>{t("title")}</Typography>
          <Typography sx={{ mt: 0.5, color: "#667085", fontSize: 13.5 }}>{t("subtitle", { date: dayjs(date).format("DD/MM/YYYY") })}</Typography>
        </Box>
        <Stack direction="row" gap={1} flexWrap="wrap" sx={{ alignSelf: { md: "center" } }}>
          <TextField type="date" size="small" value={date} onChange={(e) => e.target.value && setDate(e.target.value)} slotProps={{ htmlInput: { max: dayjs().format("YYYY-MM-DD") } }} />
          <Button variant="outlined" startIcon={<ReceiptLongOutlined />} onClick={() => setEInvoiceOpen(true)} sx={{ borderRadius: "8px" }}>{t("eInvoice.action")}</Button>
          <Button variant="outlined" color="error" startIcon={<UndoOutlined />} onClick={() => setRefundOpen(true)} sx={{ borderRadius: "8px" }}>{t("refund.action")}</Button>
          <Button variant="contained" startIcon={<Add />} onClick={() => setReceipt({ open: true })} sx={{ borderRadius: "8px" }}>{t("receipt.action")}</Button>
        </Stack>
      </Stack>

      {day.isLoading && <Stack alignItems="center" py={8}><CircularProgress size={28} /></Stack>}
      {day.isError && <Alert severity="error">{t("messages.loadFailed")}</Alert>}
      {d && (
        <>
          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr 1fr", md: "repeat(5, 1fr)" }, gap: 2, mb: 2.5 }}>
            {cards.map((card) => (
              <Paper key={card.label} variant="outlined" sx={{ p: 2, borderRadius: "12px", borderColor: card.warn ? "#FECDCA" : "#E4E7EC", bgcolor: card.warn ? "#FFFBFA" : undefined }}>
                <Typography sx={{ fontSize: 12.5, color: "#667085", fontWeight: 600 }}>{card.label}</Typography>
                <Typography sx={{ mt: 0.5, fontSize: 24, fontWeight: 700, color: card.warn ? "#B42318" : "#163B47" }}>{card.value}</Typography>
                <Typography noWrap sx={{ fontSize: 12.5, color: "#667085" }}>{card.hint}</Typography>
              </Paper>
            ))}
          </Box>

          <Stack direction={{ xs: "column", lg: "row" }} gap={2.5} alignItems="flex-start">
            <Paper variant="outlined" sx={{ flex: 1, minWidth: 0, width: "100%", borderRadius: "12px", borderColor: "#E4E7EC" }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ px: 1, borderBottom: "1px solid #E4E7EC" }}>
                <Tabs value={tab} onChange={(_, next: TabKey) => setTab(next)}>
                  <Tab value="PAYMENTS" label={`${t("tabs.PAYMENTS")} ${d.counts.transactions}`} />
                  <Tab value="REFUNDS" label={`${t("tabs.REFUNDS")} ${d.counts.refunds}`} />
                </Tabs>
                <Typography sx={{ pr: 1.5, fontSize: 12.5, color: "#667085" }}>{t("tabs.invoices", { count: d.counts.invoices })}</Typography>
              </Stack>
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      {["time", "invoice", "booking", "guest", "method", "amount", "state"].map((key) => (
                        <TableCell key={key} align={key === "amount" ? "right" : "left"} sx={{ fontSize: 12.5, color: "#667085", fontWeight: 700 }}>{t(`table.${key}`)}</TableCell>
                      ))}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {rows.length === 0 && (
                      <TableRow><TableCell colSpan={7} sx={{ py: 4, textAlign: "center", color: "#667085" }}>{t("table.empty")}</TableCell></TableRow>
                    )}
                    {rows.map((row) => (
                      <TableRow key={row.id} hover>
                        <TableCell sx={{ whiteSpace: "nowrap" }}>{dayjs(row.at).format("HH:mm")}</TableCell>
                        <TableCell sx={{ whiteSpace: "nowrap", fontWeight: 600 }}>
                          {row.invoiceId && row.invoiceCode ? <Link component={RouterLink} to={`/manager/invoices/${row.invoiceId}/print`} underline="hover" title={t("printInvoice")}>{row.invoiceCode}</Link> : row.invoiceCode ?? "—"}
                        </TableCell>
                        <TableCell sx={{ whiteSpace: "nowrap" }}>{row.bookingCode ?? "—"}</TableCell>
                        <TableCell>{row.guestName ?? "—"}</TableCell>
                        <TableCell sx={{ whiteSpace: "nowrap" }}>{t(`methods.${row.method}`, { defaultValue: row.method })}</TableCell>
                        <TableCell align="right" sx={{ whiteSpace: "nowrap", fontWeight: 600, color: row.type === "REFUND" ? "#B42318" : undefined }}>
                          {row.type === "REFUND" ? "− " : ""}{vnd(row.amount)}
                        </TableCell>
                        <TableCell>
                          <Stack direction="row" alignItems="center" gap={1} flexWrap="wrap">
                            <Chip size="small" label={t(`states.${row.state}`)} sx={{ bgcolor: STATE_STYLE[row.state].bg, color: STATE_STYLE[row.state].fg, fontWeight: 600 }} />
                            {row.type === "REFUND" && row.state === "REFUND_PENDING" && row.method === "CASH" && (
                              <>
                                <Button size="small" variant="contained" disabled={mRefundStatus.isPending} onClick={() => mRefundStatus.mutate({ id: row.id, status: "SUCCESS" })} sx={{ borderRadius: "8px", py: 0.25 }}>{t("refundActions.complete")}</Button>
                                <Button size="small" color="error" disabled={mRefundStatus.isPending} onClick={() => mRefundStatus.mutate({ id: row.id, status: "FAILED" })} sx={{ py: 0.25 }}>{t("refundActions.fail")}</Button>
                              </>
                            )}
                          </Stack>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Paper>

            <Stack gap={2.5} sx={{ width: { xs: "100%", lg: 340 }, flexShrink: 0 }}>
              <Paper variant="outlined" sx={{ p: 2, borderRadius: "12px", borderColor: "#E4E7EC" }}>
                <Typography sx={{ fontSize: 15, fontWeight: 700, color: "#163B47", mb: 1.25 }}>{t("shift.title")}</Typography>
                {[
                  [t("shift.opening"), vnd(d.drawer.openingCash)],
                  [t("shift.cashIn"), `+ ${vnd(d.drawer.cashIn)}`],
                  [t("shift.cashOut"), `− ${vnd(d.drawer.cashOut)}`],
                ].map(([label, value]) => (
                  <Stack key={label} direction="row" justifyContent="space-between" sx={{ py: 0.5, fontSize: 13.5 }}>
                    <Typography sx={{ fontSize: 13.5, color: "#475467" }}>{label}</Typography>
                    <Typography sx={{ fontSize: 13.5 }}>{value}</Typography>
                  </Stack>
                ))}
                <Divider sx={{ my: 1 }} />
                <Stack direction="row" justifyContent="space-between" sx={{ mb: 1.5 }}>
                  <Typography sx={{ fontSize: 13.5, fontWeight: 700 }}>{t("shift.expected")}</Typography>
                  <Typography sx={{ fontSize: 13.5, fontWeight: 700 }}>{vnd(d.drawer.expectedCash)}</Typography>
                </Stack>
                {d.shiftClose ? (
                  <Alert severity={d.shiftClose.difference === 0 ? "success" : "warning"}>
                    {t("shift.closedAt", { time: dayjs(d.shiftClose.closedAt).format("HH:mm"), counted: vnd(d.shiftClose.countedCash) })}
                    {d.shiftClose.difference !== 0 && ` · ${t("shift.diff", { diff: vnd(d.shiftClose.difference) })}`}
                  </Alert>
                ) : (
                  <Stack gap={1.25}>
                    <TextField
                      size="small"
                      label={t("shift.counted")}
                      value={counted ? countedValue.toLocaleString("vi-VN") : ""}
                      onChange={(e) => setCounted(e.target.value.replace(/\D/g, ""))}
                      helperText={counted ? t("shift.diff", { diff: vnd(diff) }) : undefined}
                      error={needsNote}
                      slotProps={{ input: { endAdornment: <InputAdornment position="end">₫</InputAdornment> } }}
                    />
                    {needsNote && <TextField size="small" label={t("shift.note")} value={note} onChange={(e) => setNote(e.target.value)} />}
                    <Button variant="contained" disabled={!counted || (needsNote && !note.trim()) || mClose.isPending || !isToday} onClick={() => mClose.mutate()}>
                      {t("shift.close")}
                    </Button>
                  </Stack>
                )}
              </Paper>

              <Paper variant="outlined" sx={{ p: 2, borderRadius: "12px", borderColor: "#E4E7EC" }}>
                <Typography sx={{ fontSize: 15, fontWeight: 700, color: "#163B47", mb: 1 }}>{t("debts.title")}</Typography>
                {d.debts.length === 0 && <Typography sx={{ fontSize: 13, color: "#667085" }}>{t("debts.none")}</Typography>}
                <Stack divider={<Divider />}>
                  {d.debts.slice(0, 8).map((debt) => (
                    <Stack
                      key={debt.invoiceId}
                      direction="row"
                      justifyContent="space-between"
                      alignItems="center"
                      onClick={() => setReceipt({ open: true, query: debt.bookingCode })}
                      sx={{ py: 1, cursor: "pointer", "&:hover": { bgcolor: "#F9FAFB" } }}
                    >
                      <Box sx={{ minWidth: 0 }}>
                        <Typography noWrap sx={{ fontSize: 13.5, fontWeight: 600 }}>{debt.guestName}</Typography>
                        <Typography sx={{ fontSize: 12, color: debt.checkOutToday ? "#B42318" : "#667085" }}>
                          {[debt.room, debt.checkOutToday ? t("debts.checkOutToday") : t(`debts.status.${debt.bookingStatus}`, { date: dayjs(debt.checkOutDate).format("DD/MM") })].filter(Boolean).join(" · ")}
                        </Typography>
                      </Box>
                      <Typography sx={{ fontSize: 13.5, fontWeight: 700, whiteSpace: "nowrap" }}>{vnd(debt.amount)}</Typography>
                    </Stack>
                  ))}
                </Stack>
              </Paper>
            </Stack>
          </Stack>
        </>
      )}

      <ReceiptDialog
        open={receipt.open}
        initialQuery={receipt.query}
        cardEnabled={settings.data?.payment.methods.CARD ?? false}
        submitting={mReceipt.isPending}
        onClose={() => setReceipt({ open: false })}
        onSubmit={(input) => mReceipt.mutate(input)}
      />
      <RefundDialog open={refundOpen} submitting={mRefund.isPending} onClose={() => setRefundOpen(false)} onSubmit={(input, booking) => mRefund.mutate({ input, guest: booking.guestName })} />
      <EInvoiceDialog open={eInvoiceOpen} submitting={mEInvoice.isPending} onClose={() => setEInvoiceOpen(false)} onSubmit={(body) => mEInvoice.mutate(body)} />
      <GlobalSnackbar alert={alert} closeSnackbar={closeSnackbar} />
    </>
  );
};

export default CashierPage;
