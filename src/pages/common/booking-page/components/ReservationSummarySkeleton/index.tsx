import { Box, Skeleton, Stack } from "@mui/material";
import { useTranslation } from "react-i18next";
import { glaze } from "../../../../../clientTheme";

const ReservationSummarySkeleton = () => {
  const { t } = useTranslation("client");
  return (
    <Box sx={{ p: 3, bgcolor: glaze.card, border: `1px solid ${glaze.line}`, borderRadius: "22px" }} aria-label={t("booking.states.loadingSummary")}>
      <Stack direction="row" spacing={2} alignItems="flex-end">
        <Skeleton variant="rectangular" sx={{ width: 96, height: 120, borderRadius: "999px 999px 0 0" }} />
        <Box sx={{ flex: 1 }}><Skeleton width={110} /><Skeleton height={38} width="70%" /></Box>
      </Stack>
      <Skeleton height={60} sx={{ my: 2 }} />
      <Skeleton width="60%" />
      <Skeleton width="80%" />
      <Skeleton variant="rectangular" height={56} sx={{ borderRadius: "16px", mt: 2 }} />
    </Box>
  );
};

export default ReservationSummarySkeleton;
