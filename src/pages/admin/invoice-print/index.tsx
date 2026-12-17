import { useState } from "react";
import { Link as RouterLink, useParams } from "react-router-dom";
import { Alert, Box, Button, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, Stack, TextField, ToggleButton, ToggleButtonGroup, Typography } from "@mui/material";
import { ArrowBack, MailOutline, PrintOutlined } from "@mui/icons-material";
import { useMutation, useQuery } from "@tanstack/react-query";
import { GlobalSnackbar } from "@components/index";
import useSnackbar from "@hooks/useSnackbar";
import { useTranslation } from "react-i18next";
import StaffInvoiceService from "@services/staff/invoice.service";
import InvoiceSheet, { InvoicePrintStyle, type InvoicePaper } from "@components/InvoiceSheet";

type Paper = InvoicePaper;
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
      <InvoicePrintStyle paper={paper} />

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

      {data && <InvoiceSheet data={data} paper={paper} />}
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
