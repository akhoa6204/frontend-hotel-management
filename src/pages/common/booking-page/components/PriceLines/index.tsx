import { Box, Stack, Typography } from "@mui/material";
import { fmtVND } from "@utils/format";
import { useTranslation } from "react-i18next";
import { glaze, serif } from "../../../../../clientTheme";
import { useBookingContext } from "../../BookingContext";

/** Subtotal, discount and total from the server quote. */
const PriceLines = () => {
  const { t } = useTranslation("client");
  const { pricing } = useBookingContext();
  const promotion = pricing?.promotion ?? pricing?.autoPromotion;

  return (
    <Box>
      <Typography component="h3" sx={{ fontSize: 12, letterSpacing: ".16em", fontWeight: 600, color: glaze.muted, textTransform: "uppercase" }}>
        {t("booking.summary.priceSummary")}
      </Typography>
      <Stack spacing={1.25} sx={{ mt: 1.5 }}>
        <Stack direction="row" justifyContent="space-between" spacing={2}>
          <Typography color="text.secondary">{t("booking.summary.roomSubtotal")}</Typography>
          <Typography fontWeight={600}>{fmtVND(pricing?.subtotal ?? 0)} VND</Typography>
        </Stack>
        {(pricing?.totalDiscount ?? 0) > 0 && (
          <Stack direction="row" justifyContent="space-between" spacing={2}>
            <Box>
              <Typography color="text.secondary">{t("booking.summary.discount")}</Typography>
              {promotion?.name && <Typography variant="caption" color="text.secondary">{promotion.name}</Typography>}
            </Box>
            <Typography fontWeight={600} sx={{ color: glaze.success }}>− {fmtVND(pricing?.totalDiscount ?? 0)} VND</Typography>
          </Stack>
        )}
      </Stack>
      <Stack direction="row" justifyContent="space-between" alignItems="baseline" spacing={2} sx={{ mt: 2, pt: 2, borderTop: `1px dashed ${glaze.dashed}` }}>
        <Typography fontWeight={700}>{t("booking.summary.total")}</Typography>
        <Typography sx={{ fontFamily: serif, fontSize: { xs: 26, md: 28 }, whiteSpace: "nowrap" }}>{fmtVND(pricing?.finalTotal ?? 0)} VND</Typography>
      </Stack>
    </Box>
  );
};

export default PriceLines;
