import { useState } from "react";
import { Link as RouterLink, useParams } from "react-router-dom";
import { Alert, Box, Button, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, Stack, TextField, ToggleButton, ToggleButtonGroup, Typography } from "@mui/material";
import { ArrowBack, MailOutline, PrintOutlined } from "@mui/icons-material";
import { useMutation, useQuery } from "@tanstack/react-query";
import { GlobalSnackbar } from "@components/index";
import useSnackbar from "@hooks/useSnackbar";
import dayjs from "dayjs";
import { useTranslation } from "react-i18next";
import StaffInvoiceService from "@services/staff/invoice.service";

type Paper = "A4" | "A5" | "K80";
const PAPER_WIDTH: Record<Paper, string> = { A4: "210mm", A5: "148mm", K80: "80mm" };
const PAGE_SIZE: Record<Paper, string> = { A4: "A4", A5: "A5", K80: "80mm 297mm" };

const money = (value: number) => Math.round(value).toLocaleString("vi-VN");
const getErrorMessage = (error: unknown, fallback: string) => {
  const candidate = error as { message?: string; response?: { data?: { message?: string } } } | null;
  return candidate?.response?.data?.message || candidate?.message || fallback;
};

const InvoicePrintPage = () => {
  const { t } = useTranslation("invoicePrint");
  const { id = "" } = useParams();
  const [paper, setPaper] = useState<Paper>("A4");
  const doc = useQuery({ queryKey: ["invoice-print", id], queryFn: () => StaffInvoiceService.getPrint(id), enabled: Boolean(id) });
  const data = doc.data;
  const narrow = paper === "K80";
  const { alert, showSuccess, showError, closeSnackbar } = useSnackbar();
  const [emailTo, setEmailTo] = useState<string | null>(null);
  const sendEmail = useMutation({
    mutationFn: (to: string) => StaffInvoiceService.sendEmail(id, to.trim() || undefined),
    onSuccess: (result) => {
      setEmailTo(null);
      showSuccess(t("emailSent", { to: result.to }));
    },
    onError: (error) => showError(getErrorMessage(error, t("emailFailed"))),
  });

  return (
    <Box sx={{ p: { xs: 2, md: 3 } }}>
      {/* Only the sheet is printed; the app chrome and this toolbar are hidden. */}
      <style>{`@media print {
        @page { size: ${PAGE_SIZE[paper]}; margin: ${narrow ? "4mm" : "12mm"}; }
        body * { visibility: hidden !important; }
        #invoice-sheet, #invoice-sheet * { visibility: visible !important; }
        #invoice-sheet { position: absolute; left: 0; top: 0; width: 100% !important; box-shadow: none !important; border: 0 !important; margin: 0 !important; }
      }`}</style>

      <Stack direction={{ xs: "column", md: "row" }} justifyContent="space-between" alignItems={{ md: "center" }} gap={2} sx={{ mb: 2.5 }}>
        <Box>
          <Button component={RouterLink} to="/manager/cashier" startIcon={<ArrowBack />} size="small" sx={{ mb: 0.5, ml: -1 }}>{t("back")}</Button>
          <Typography sx={{ fontSize: 22, fontWeight: 700, color: "#163B47" }}>{t("title", { code: data?.invoice.code ?? "" })}</Typography>
          {data && <Typography sx={{ color: "#667085", fontSize: 13.5 }}>{data.booking.code} · {data.guest.name}{data.booking.room ? ` · ${t("room", { room: data.booking.room })}` : ""}</Typography>}
        </Box>
        <Stack direction="row" gap={1} alignItems="center">
          <Typography sx={{ fontSize: 13, color: "#667085" }}>{t("paper")}</Typography>
          <ToggleButtonGroup exclusive size="small" value={paper} onChange={(_, next: Paper | null) => next && setPaper(next)}>
            <ToggleButton value="A4">A4</ToggleButton>
            <ToggleButton value="A5">A5</ToggleButton>
            <ToggleButton value="K80">{t("receipt")}</ToggleButton>
          </ToggleButtonGroup>
          <Button variant="outlined" startIcon={<MailOutline />} disabled={!data || data.invoice.status === "CANCELLED"} onClick={() => setEmailTo(data?.guest.email ?? "")}>{t("email")}</Button>
          <Button variant="contained" startIcon={<PrintOutlined />} disabled={!data} onClick={() => window.print()}>{t("print")}</Button>
        </Stack>
      </Stack>

      {doc.isLoading && <Box sx={{ p: 8, textAlign: "center" }}><CircularProgress size={28} /></Box>}
      {doc.isError && <Alert severity="error">{getErrorMessage(doc.error, t("failed"))}</Alert>}

      {data && (
        <Box
          id="invoice-sheet"
          sx={{
            mx: "auto", width: PAPER_WIDTH[paper], maxWidth: "100%", bgcolor: "#fff", color: "#111827",
            border: "1px solid #E4E7EC", boxShadow: "0 8px 24px rgba(16,24,40,0.08)", p: narrow ? "14px" : "36px",
            fontSize: narrow ? 11 : 13, lineHeight: 1.5,
            "& table": { width: "100%", borderCollapse: "collapse" },
            "& th": { textAlign: "left", fontWeight: 600, color: "#475467", borderBottom: "1px solid #D0D5DD", py: 0.75, fontSize: narrow ? 10.5 : 12 },
            "& td": { borderBottom: "1px solid #F2F4F7", py: 0.75, verticalAlign: "top" },
            "& .num": { textAlign: "right", whiteSpace: "nowrap" },
          }}
        >
          <Stack direction={narrow ? "column" : "row"} justifyContent="space-between" alignItems={narrow ? "center" : "flex-start"} gap={1.5} sx={{ textAlign: narrow ? "center" : "left" }}>
            <Box>
              <Typography sx={{ fontSize: narrow ? 14 : 18, fontWeight: 800, letterSpacing: 1, color: "#163B47" }}>{data.hotel.name.toUpperCase()}</Typography>
              <Box>{data.hotel.address}</Box>
              <Box>{[data.hotel.taxCode ? `MST ${data.hotel.taxCode}` : null, data.hotel.phone].filter(Boolean).join(" · ")}</Box>
            </Box>
            <Box sx={{ textAlign: narrow ? "center" : "right" }}>
              <Typography sx={{ fontSize: narrow ? 14 : 20, fontWeight: 800, letterSpacing: 2 }}>{t("sheet.heading")}</Typography>
              <Box>{t("sheet.number", { code: data.invoice.code, date: dayjs(data.invoice.paidAt ?? data.invoice.issuedAt).format("DD/MM/YYYY") })}</Box>
              {data.eInvoice && <Box>{t("sheet.eInvoice", { series: data.eInvoice.series, number: data.eInvoice.number })}</Box>}
            </Box>
          </Stack>

          <Box sx={{ display: "grid", gridTemplateColumns: narrow ? "1fr" : "1fr 1fr", gap: 1.5, my: 2.5, p: 1.5, bgcolor: "#F8FAFC", borderRadius: "6px" }}>
            <Box>
              <Box sx={{ color: "#667085", fontSize: "0.9em" }}>{t("sheet.guest")}</Box>
              <Box sx={{ fontWeight: 700 }}>{data.guest.name}</Box>
              <Box>{data.guest.phone}</Box>
            </Box>
            <Box>
              <Box sx={{ color: "#667085", fontSize: "0.9em" }}>{t("sheet.booking")}</Box>
              <Box sx={{ fontWeight: 700 }}>{data.booking.code}{data.booking.room ? ` · ${t("room", { room: data.booking.room })}` : ""}</Box>
              <Box>{dayjs(data.booking.checkIn).format("DD/MM")} → {dayjs(data.booking.checkOut).format("DD/MM")} · {t("sheet.nights", { count: data.booking.nights })}</Box>
            </Box>
          </Box>

          <table>
            <thead>
              <tr>
                <th>{t("sheet.item")}</th>
                <th className="num">{t("sheet.qty")}</th>
                {!narrow && <th className="num">{t("sheet.unitPrice")}</th>}
                <th className="num">{t("sheet.amount")}</th>
              </tr>
            </thead>
            <tbody>
              {data.lines.map((line) => (
                <tr key={line.id}>
                  <td>{line.label}</td>
                  <td className="num">{line.unit === "NIGHT" ? t("sheet.nights", { count: line.quantity }) : line.quantity}</td>
                  {!narrow && <td className="num">{money(line.unitPrice)}</td>}
                  <td className="num">{money(line.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <Box sx={{ ml: "auto", mt: 1.5, width: narrow ? "100%" : "55%" }}>
            {[
              [t("sheet.subtotal"), money(data.money.subtotal)],
              ...(data.money.discount ? [[t("sheet.discount"), `− ${money(data.money.discount)}`]] : []),
              ...(data.money.serviceCharge ? [[t("sheet.serviceCharge", { percent: data.money.serviceChargePercent }), money(data.money.serviceCharge)]] : []),
              ...(data.money.tax ? [[t("sheet.vat", { percent: data.money.vatPercent }), money(data.money.tax)]] : []),
            ].map(([name, value]) => (
              <Stack key={name} direction="row" justifyContent="space-between" sx={{ py: 0.25 }}><span>{name}</span><span>{value}</span></Stack>
            ))}
            <Stack direction="row" justifyContent="space-between" sx={{ py: 0.75, my: 0.5, borderTop: "1px solid #111827", borderBottom: "1px solid #111827", fontWeight: 800, fontSize: "1.15em" }}>
              <span>{t("sheet.total")}</span><span>{money(data.money.total)} ₫</span>
            </Stack>
            <Stack direction="row" justifyContent="space-between" sx={{ py: 0.25 }}><span>{t("sheet.paid")}</span><span>{money(data.money.paid)} ₫</span></Stack>
            {data.money.deposit > 0 && <Stack direction="row" justifyContent="space-between" sx={{ py: 0.25, color: "#667085" }}><span>{t("sheet.deposit")}</span><span>{money(data.money.deposit)} ₫</span></Stack>}
            {data.money.refunded > 0 && <Stack direction="row" justifyContent="space-between" sx={{ py: 0.25 }}><span>{t("sheet.refunded")}</span><span>{money(data.money.refunded)} ₫</span></Stack>}
            <Stack direction="row" justifyContent="space-between" sx={{ py: 0.25, fontWeight: 700, color: data.money.remaining > 0 ? "#B42318" : undefined }}>
              <span>{t("sheet.remaining")}</span><span>{money(data.money.remaining)} ₫</span>
            </Stack>
          </Box>

          {!narrow && (
            <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", textAlign: "center", mt: 4, mb: 6 }}>
              <Box><Box sx={{ fontWeight: 700 }}>{t("sheet.customer")}</Box><Box sx={{ color: "#667085", fontSize: "0.9em" }}>{t("sheet.sign")}</Box></Box>
              <Box><Box sx={{ fontWeight: 700 }}>{t("sheet.cashier")}</Box><Box sx={{ mt: 6 }}>{data.cashier ?? ""}</Box></Box>
            </Box>
          )}
          <Box sx={{ textAlign: "center", color: "#667085", fontSize: "0.9em", mt: narrow ? 2 : 0 }}>{t("sheet.footer")}</Box>
        </Box>
      )}
      <Dialog open={emailTo !== null} onClose={() => !sendEmail.isPending && setEmailTo(null)} fullWidth maxWidth="xs">
        <DialogTitle>{t("emailTitle")}</DialogTitle>
        <DialogContent>
          <TextField autoFocus fullWidth type="email" margin="dense" label={t("emailLabel")} value={emailTo ?? ""} onChange={(event) => setEmailTo(event.target.value)} helperText={t("emailHint")} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEmailTo(null)} disabled={sendEmail.isPending}>{t("cancel")}</Button>
          <Button variant="contained" disabled={sendEmail.isPending || !(emailTo ?? "").trim()} onClick={() => sendEmail.mutate(emailTo ?? "")}>{sendEmail.isPending ? <CircularProgress size={18} /> : t("emailSend")}</Button>
        </DialogActions>
      </Dialog>
      <GlobalSnackbar alert={alert} closeSnackbar={closeSnackbar} />
    </Box>
  );
};

export default InvoicePrintPage;
