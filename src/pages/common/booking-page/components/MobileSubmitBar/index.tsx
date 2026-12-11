import { StickyActionBar } from "@components/client-ui";
import { Box, Button, Typography } from "@mui/material";
import { fmtVND } from "@utils/format";
import { useTranslation } from "react-i18next";
import { serif } from "../../../../../clientTheme";
import { useBookingContext } from "../../BookingContext";

/** Total and "continue to payment" pinned to the bottom below md. Submits the booking form by id. */
const MobileSubmitBar = () => {
  const { t } = useTranslation("client");
  const { pricing, loadingQuote, loadingCreateBooking } = useBookingContext();
  return (
    <StickyActionBar>
      <Box sx={{ minWidth: 0, flex: 1 }}>
        <Typography variant="caption" color="text.secondary">{t("booking.summary.total")}</Typography>
        <Typography sx={{ fontFamily: serif, fontSize: 21, lineHeight: 1.2 }} noWrap>{fmtVND(pricing?.finalTotal ?? 0)} VND</Typography>
      </Box>
      <Button type="submit" form="booking-form" variant="contained" disabled={!pricing || loadingQuote || loadingCreateBooking} sx={{ flex: "none" }}>
        {loadingCreateBooking ? t("booking.actions.creating") : t("booking.actions.continueToPayment")}
      </Button>
    </StickyActionBar>
  );
};

export default MobileSubmitBar;
