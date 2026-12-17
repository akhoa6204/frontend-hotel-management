import { Alert, Chip, Stack } from "@mui/material";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { StaffSearchService } from "@services/staff/search.service";

/** VIP / blacklist chips and the front-desk note of the guest behind a booking. */
const GuestProfileBadge = ({ bookingId }: { bookingId: string | number }) => {
  const { t } = useTranslation("search");
  const { data } = useQuery({
    queryKey: ["booking-guest-profile", String(bookingId)],
    queryFn: () => StaffSearchService.bookingGuest(bookingId),
    staleTime: 60_000,
  });
  if (!data) return null;
  return (
    <Stack spacing={0.75} sx={{ mt: 0.75 }}>
      <Stack direction="row" gap={0.75} flexWrap="wrap">
        {data.vip && <Chip size="small" label="VIP" sx={{ height: 22, bgcolor: "#FEF0C7", color: "#93370D", fontWeight: 700 }} />}
        {data.blacklisted && <Chip size="small" label={t("blacklist")} sx={{ height: 22, bgcolor: "#FEE4E2", color: "#B42318", fontWeight: 700 }} />}
        {data.tags.includes("CORPORATE") && <Chip size="small" label={t("corporate")} sx={{ height: 22 }} />}
      </Stack>
      {data.note && (
        <Alert severity={data.blacklisted ? "error" : "info"} sx={{ py: 0, fontSize: 12.5 }}>
          {t("note")}: {data.note}
        </Alert>
      )}
    </Stack>
  );
};

export default GuestProfileBadge;
