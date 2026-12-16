import { GlobalSnackbar } from "@components/index";
import type { SettingGroup } from "@constant/response/SettingsResponse";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  List,
  ListItemButton,
  ListItemText,
  Paper,
  Stack,
  Tab,
  Tabs,
  Typography,
} from "@mui/material";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router-dom";
import BookingPolicySection from "./components/BookingPolicySection";
import HotelSection from "./components/HotelSection";
import PaymentSection from "./components/PaymentSection";
import TaxFeeSection from "./components/TaxFeeSection";
import useSettings from "./useSettings";

const GROUPS: SettingGroup[] = ["hotel", "bookingPolicy", "taxFee", "payment"];

const isGroup = (value: string | null): value is SettingGroup =>
  GROUPS.includes(value as SettingGroup);

const SettingsPage = () => {
  const { t } = useTranslation("settings");
  const [searchParams, setSearchParams] = useSearchParams();
  const tabParam = searchParams.get("tab");
  const group: SettingGroup = isGroup(tabParam) ? tabParam : "hotel";
  const { draft, loading, error, refetch, dirty, saving, save, reset, change, alert, closeSnackbar } =
    useSettings(group);

  const selectGroup = (next: SettingGroup) => setSearchParams({ tab: next }, { replace: true });

  const renderSection = () => {
    if (!draft) return null;
    switch (group) {
      case "hotel":
        return <HotelSection value={draft.hotel} onChange={(v) => change("hotel", v)} />;
      case "bookingPolicy":
        return <BookingPolicySection value={draft.bookingPolicy} onChange={(v) => change("bookingPolicy", v)} />;
      case "taxFee":
        return <TaxFeeSection value={draft.taxFee} onChange={(v) => change("taxFee", v)} />;
      case "payment":
        return <PaymentSection value={draft.payment} onChange={(v) => change("payment", v)} />;
    }
  };

  return (
    <>
      <Box sx={{ mb: 2.5 }}>
        <Typography component="h1" sx={{ color: "#163B47", fontSize: { xs: 26, md: 29 }, lineHeight: 1.25, fontWeight: 700 }}>
          {t("title")} · {t(`groups.${group}`)}
        </Typography>
        <Typography sx={{ mt: 0.5, color: "#667085", fontSize: 13.5 }}>{t("subtitle")}</Typography>
      </Box>

      <Tabs
        value={group}
        onChange={(_, next: SettingGroup) => selectGroup(next)}
        variant="scrollable"
        allowScrollButtonsMobile
        sx={{ display: { xs: "flex", md: "none" }, mb: 2 }}
      >
        {GROUPS.map((item) => (
          <Tab key={item} value={item} label={t(`groups.${item}`)} />
        ))}
      </Tabs>

      <Stack direction={{ xs: "column", md: "row" }} gap={2.5} alignItems="flex-start">
        <Paper
          variant="outlined"
          component="nav"
          aria-label={t("title")}
          sx={{ display: { xs: "none", md: "block" }, width: 240, flexShrink: 0, borderRadius: "12px", borderColor: "#E4E7EC", py: 1 }}
        >
          <List disablePadding>
            {GROUPS.map((item) => (
              <ListItemButton
                key={item}
                selected={item === group}
                onClick={() => selectGroup(item)}
                sx={{ mx: 1, borderRadius: "8px", "&.Mui-selected": { bgcolor: "#E8F1F3", color: "#163B47" } }}
              >
                <ListItemText primary={t(`groups.${item}`)} primaryTypographyProps={{ fontSize: 14, fontWeight: item === group ? 700 : 500 }} />
              </ListItemButton>
            ))}
          </List>
        </Paper>

        <Box sx={{ flex: 1, minWidth: 0, width: "100%" }}>
          {loading && (
            <Stack alignItems="center" sx={{ py: 8 }}>
              <CircularProgress size={28} />
            </Stack>
          )}
          {error && (
            <Alert severity="error" action={<Button color="inherit" size="small" onClick={() => refetch()}>{t("retry")}</Button>}>
              {t("loadFailed")}
            </Alert>
          )}
          {draft && (
            <Stack spacing={2}>
              {renderSection()}
              <Paper
                variant="outlined"
                sx={{
                  position: "sticky",
                  bottom: 16,
                  p: 1.5,
                  borderRadius: "12px",
                  borderColor: "#E4E7EC",
                  boxShadow: dirty ? "0 8px 24px rgba(16,24,40,0.12)" : "none",
                }}
              >
                <Stack direction="row" alignItems="center" justifyContent="space-between" gap={1.5}>
                  <Typography sx={{ fontSize: 13, color: dirty ? "#B54708" : "#667085" }}>
                    {dirty ? t("unsaved") : t("appliesImmediately")}
                  </Typography>
                  <Stack direction="row" gap={1}>
                    <Button variant="outlined" disabled={!dirty || saving} onClick={reset} sx={{ borderRadius: "8px" }}>
                      {t("cancel")}
                    </Button>
                    <Button variant="contained" disabled={!dirty || saving} onClick={save} sx={{ borderRadius: "8px" }}>
                      {saving ? t("saving") : t("save")}
                    </Button>
                  </Stack>
                </Stack>
              </Paper>
            </Stack>
          )}
        </Box>
      </Stack>

      <GlobalSnackbar alert={alert} closeSnackbar={closeSnackbar} />
    </>
  );
};

export default SettingsPage;
