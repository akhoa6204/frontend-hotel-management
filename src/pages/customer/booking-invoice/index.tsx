import { Link as RouterLink, useParams } from "react-router-dom";
import { Alert, Box, Button, CircularProgress, Stack, Typography } from "@mui/material";
import { ArrowBack, PrintOutlined } from "@mui/icons-material";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import MyBookingService from "@services/me/booking.service";
import InvoiceSheet, { InvoicePrintStyle } from "@components/InvoiceSheet";
import { apiErrorMessage } from "@utils/apiError";

/** The guest's invoice for one of their bookings, printable or savable as PDF. */
const BookingInvoicePage = () => {
  const { t } = useTranslation("client");
  const { id = "" } = useParams();
  const doc = useQuery({ queryKey: ["my-booking-invoice", id], queryFn: () => MyBookingService.getInvoice(id), enabled: Boolean(id) });
  const data = doc.data;

  return (
    <Box>
      <InvoicePrintStyle paper="A4" />
      <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" alignItems={{ sm: "center" }} gap={1.5} sx={{ mb: 2.5 }}>
        <Box>
          <Button component={RouterLink} to={`/account/bookings/${id}`} startIcon={<ArrowBack />} size="small" sx={{ mb: 0.5, ml: -1 }}>
            {t("bookingDetail.invoice.back")}
          </Button>
          <Typography sx={{ fontSize: 22, fontWeight: 700 }}>{t("bookingDetail.invoice.title", { code: data?.invoice.code ?? "" })}</Typography>
        </Box>
        <Button variant="contained" startIcon={<PrintOutlined />} disabled={!data} onClick={() => window.print()}>
          {t("bookingDetail.invoice.print")}
        </Button>
      </Stack>
      {doc.isLoading && <Box sx={{ p: 8, textAlign: "center" }}><CircularProgress size={28} /></Box>}
      {doc.isError && <Alert severity="error">{apiErrorMessage(doc.error, t("bookingDetail.invoice.failed"))}</Alert>}
      {data && <Box sx={{ overflowX: "auto" }}><InvoiceSheet data={data} paper="A4" /></Box>}
    </Box>
  );
};

export default BookingInvoicePage;
