import { useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  IconButton,
  Paper,
  Stack,
  Switch,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import { Add, ChevronLeft, ChevronRight, DeleteOutline, EditOutlined, LightbulbOutlined } from "@mui/icons-material";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import dayjs from "dayjs";
import { useTranslation } from "react-i18next";
import { GlobalSnackbar } from "@components/index";
import useSnackbar from "@hooks/useSnackbar";
import useAuth from "@hooks/useAuth";
import StaffPricingService from "@services/staff/pricing.service";
import type { BulkRatesRequest, PricingRule, PricingRuleRequest, RateCell } from "@constant/response/PricingResponse";
import BulkEditDialog, { type BulkPreset } from "./components/BulkEditDialog";
import RuleDialog from "./components/RuleDialog";

const DAYS = 14;
const HIGH_OCCUPANCY = 90;
const key = (roomTypeId: number, date: string) => `${roomTypeId}:${date}`;
const thousands = (value: number) => (value / 1000).toLocaleString("vi-VN", { maximumFractionDigits: 0 });

const getErrorMessage = (error: unknown, fallback: string) => {
  const candidate = error as { message?: string; response?: { data?: { message?: string } } } | null;
  return candidate?.response?.data?.message || candidate?.message || fallback;
};

const PricingPage = () => {
  const { t } = useTranslation(["pricing", "common"]);
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const canEdit = user?.roleName === "ADMIN" || user?.roleName === "MANAGER";
  const { alert, showSuccess, showError, closeSnackbar } = useSnackbar();
  const [from, setFrom] = useState(() => dayjs().format("YYYY-MM-DD"));
  const [pending, setPending] = useState<Record<string, { roomTypeId: number; date: string; price: number | null }>>({});
  const [editing, setEditing] = useState<{ roomTypeId: number; date: string; value: string } | null>(null);
  const [bulkPreset, setBulkPreset] = useState<BulkPreset | null>(null);
  const [bulkOpen, setBulkOpen] = useState(false);
  const [ruleOpen, setRuleOpen] = useState(false);
  const [ruleTarget, setRuleTarget] = useState<PricingRule | null>(null);

  const calendar = useQuery({ queryKey: ["pricing", "calendar", from], queryFn: () => StaffPricingService.calendar(from, DAYS) });
  const rules = useQuery({ queryKey: ["pricing", "rules"], queryFn: StaffPricingService.rules });
  const refresh = () => queryClient.invalidateQueries({ queryKey: ["pricing"] });

  const save = useMutation({
    mutationFn: () => StaffPricingService.saveRates(Object.values(pending)),
    onSuccess: () => { setPending({}); showSuccess(t("messages.saved")); refresh(); },
    onError: (e) => showError(getErrorMessage(e, t("messages.failed"))),
  });
  const bulk = useMutation({
    mutationFn: (body: BulkRatesRequest) => StaffPricingService.bulk(body),
    onSuccess: (result) => { setBulkOpen(false); showSuccess(t("messages.bulkApplied", { count: result.changed })); refresh(); },
    onError: (e) => showError(getErrorMessage(e, t("messages.failed"))),
  });
  const saveRule = useMutation({
    mutationFn: ({ type, ...rest }: PricingRuleRequest) => (ruleTarget ? StaffPricingService.updateRule(ruleTarget.id, rest) : StaffPricingService.createRule({ type, ...rest })),
    onSuccess: () => { setRuleOpen(false); showSuccess(t("messages.ruleSaved")); refresh(); },
    onError: (e) => showError(getErrorMessage(e, t("messages.failed"))),
  });
  const toggleRule = useMutation({
    mutationFn: (rule: PricingRule) => StaffPricingService.updateRule(rule.id, { isActive: !rule.isActive }),
    onSuccess: refresh,
    onError: (e) => showError(getErrorMessage(e, t("messages.failed"))),
  });
  const deleteRule = useMutation({
    mutationFn: (rule: PricingRule) => StaffPricingService.deleteRule(rule.id),
    onSuccess: () => { showSuccess(t("messages.ruleDeleted")); refresh(); },
    onError: (e) => showError(getErrorMessage(e, t("messages.failed"))),
  });

  const data = calendar.data;
  const busyDays = useMemo(() => (data?.days ?? []).filter((day) => day.occupancy >= HIGH_OCCUPANCY), [data]);
  const pendingCount = Object.keys(pending).length;

  const shift = (days: number) => {
    if (pendingCount && !window.confirm(t("messages.discard"))) return;
    setPending({});
    setFrom(dayjs(from).add(days, "day").format("YYYY-MM-DD"));
  };

  const commitEdit = () => {
    if (!editing || !data) return;
    const type = data.roomTypes.find((row) => row.id === editing.roomTypeId);
    const cell = type?.rates.find((rate) => rate.date === editing.date);
    const raw = editing.value.trim();
    // Prices are typed in thousands, like the grid shows them; empty clears the override.
    const price = raw === "" ? null : Math.round(Number(raw.replace(/[^\d.]/g, "")) * 1000);
    setEditing(null);
    if (!cell || (price !== null && (!Number.isFinite(price) || price <= 0))) return;
    if (price === cell.price || (price === null && cell.source !== "OVERRIDE")) {
      setPending((prev) => {
        const next = { ...prev };
        delete next[key(editing.roomTypeId, editing.date)];
        return next;
      });
      return;
    }
    setPending((prev) => ({ ...prev, [key(editing.roomTypeId, editing.date)]: { roomTypeId: editing.roomTypeId, date: editing.date, price } }));
  };

  const cellView = (roomTypeId: number, cell: RateCell) => {
    const change = pending[key(roomTypeId, cell.date)];
    const price = change ? change.price : cell.price;
    return { price, changed: Boolean(change), strong: cell.source !== "BASE" };
  };

  const suggest = () => {
    if (!data || !busyDays.length) return;
    setBulkPreset({
      roomTypeIds: data.roomTypes.map((row) => row.id),
      from: busyDays[0].date,
      to: busyDays[busyDays.length - 1].date,
      mode: "PERCENT",
      value: 10,
    });
    setBulkOpen(true);
  };

  const conditionText = (rule: PricingRule) => {
    const c = rule.conditions as Record<string, unknown>;
    switch (rule.type) {
      case "EARLY_BIRD": return t("conditions.EARLY_BIRD", { days: c.daysBefore });
      case "LAST_MINUTE": return t("conditions.LAST_MINUTE", { hours: c.withinHours, occupancy: c.occupancyBelow });
      case "LONG_STAY": return t("conditions.LONG_STAY", { nights: c.minNights });
      case "WEEKEND": return ((c.weekdays as number[]) ?? []).map((d) => t(`weekdays.${d}`)).join(", ");
      case "SEASON": return `${dayjs(String(c.from)).format("DD/MM")} – ${dayjs(String(c.to)).format("DD/MM")}`;
      default: return "";
    }
  };

  const gridColumns = `150px repeat(${data?.days.length ?? DAYS}, minmax(50px, 1fr))`;

  return (
    <Box sx={{ p: { xs: 2, md: 3 } }}>
      <Stack direction={{ xs: "column", md: "row" }} justifyContent="space-between" alignItems={{ md: "center" }} gap={2} sx={{ mb: 2.5 }}>
        <Box>
          <Typography sx={{ fontSize: 24, fontWeight: 700, color: "#163B47" }}>{t("title")}</Typography>
          <Typography sx={{ color: "#667085", fontSize: 13.5 }}>{t("subtitle")}</Typography>
        </Box>
        <Stack direction="row" gap={1} alignItems="center" flexWrap="wrap">
          <IconButton size="small" onClick={() => shift(-DAYS)} aria-label={t("prev")}><ChevronLeft /></IconButton>
          <Typography sx={{ fontSize: 14, fontWeight: 600, color: "#344054", minWidth: 130, textAlign: "center" }}>
            {data ? `${dayjs(data.from).format("DD/MM")} – ${dayjs(data.to).format("DD/MM/YYYY")}` : "…"}
          </Typography>
          <IconButton size="small" onClick={() => shift(DAYS)} aria-label={t("next")}><ChevronRight /></IconButton>
          {canEdit && (
            <>
              <Button variant="outlined" onClick={() => { setBulkPreset({ from: data?.from, to: data?.to }); setBulkOpen(true); }}>{t("bulkEdit")}</Button>
              <Button variant="contained" disabled={!pendingCount || save.isPending} onClick={() => save.mutate()}>
                {pendingCount ? t("saveCount", { count: pendingCount }) : t("save")}
              </Button>
            </>
          )}
        </Stack>
      </Stack>

      {!canEdit && <Alert severity="info" sx={{ mb: 2 }}>{t("readOnly")}</Alert>}

      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", xl: "minmax(0, 1fr) 300px" }, gap: 2.5, alignItems: "start" }}>
        <Paper variant="outlined" sx={{ borderRadius: "14px", overflowX: "auto" }}>
          {calendar.isLoading && <Box sx={{ p: 6, textAlign: "center" }}><CircularProgress size={28} /></Box>}
          {calendar.isError && <Alert severity="error" sx={{ m: 2 }}>{getErrorMessage(calendar.error, t("messages.failed"))}</Alert>}
          {data && (
            <Box sx={{ minWidth: 860 }}>
              <Box sx={{ display: "grid", gridTemplateColumns: gridColumns, borderBottom: "1px solid #E4E7EC", bgcolor: "#F8FAFC" }}>
                <Box sx={{ p: 1.25, fontSize: 12.5, fontWeight: 600, color: "#667085" }}>{t("roomType")}</Box>
                {data.days.map((day) => (
                  <Box key={day.date} sx={{ py: 1, textAlign: "center", bgcolor: day.holiday ? "#FFF8E1" : undefined }}>
                    <Typography sx={{ fontSize: 11.5, color: day.weekday === 0 || day.weekday === 6 ? "#B42318" : "#667085" }}>{t(`weekdays.${day.weekday}`)}</Typography>
                    <Typography sx={{ fontSize: 13, fontWeight: 600, color: "#344054" }}>{dayjs(day.date).format("DD/MM")}</Typography>
                  </Box>
                ))}
              </Box>
              {data.roomTypes.map((row) => (
                <Box key={row.id} sx={{ display: "grid", gridTemplateColumns: gridColumns, borderBottom: "1px solid #F2F4F7" }}>
                  <Box sx={{ p: 1.25 }}>
                    <Typography sx={{ fontSize: 14, fontWeight: 600, color: "#1F2937" }}>{row.name}</Typography>
                    <Typography sx={{ fontSize: 12, color: "#667085" }}>{t("base", { price: thousands(row.basePrice) })}</Typography>
                  </Box>
                  {row.rates.map((cell) => {
                    const view = cellView(row.id, cell);
                    const holiday = data.days.find((day) => day.date === cell.date)?.holiday;
                    const isEditing = editing?.roomTypeId === row.id && editing.date === cell.date;
                    return (
                      <Tooltip key={cell.date} title={cell.rule ? `${cell.rule.name} (${cell.rule.adjustmentPercent > 0 ? "+" : ""}${cell.rule.adjustmentPercent}%)` : cell.source === "OVERRIDE" ? t("override") : ""}>
                        <Box
                          onClick={() => canEdit && !isEditing && setEditing({ roomTypeId: row.id, date: cell.date, value: view.price == null ? "" : String(view.price / 1000) })}
                          sx={{
                            display: "flex", alignItems: "center", justifyContent: "center", minHeight: 52,
                            bgcolor: view.changed ? "#EAF4FF" : holiday ? "#FFF8E1" : undefined,
                            cursor: canEdit ? "pointer" : "default",
                            "&:hover": canEdit ? { bgcolor: "#F2F7FB" } : undefined,
                          }}
                        >
                          {isEditing ? (
                            <TextField
                              autoFocus size="small" value={editing.value}
                              onChange={(e) => setEditing({ ...editing, value: e.target.value })}
                              onBlur={commitEdit}
                              onKeyDown={(e) => { if (e.key === "Enter") commitEdit(); if (e.key === "Escape") setEditing(null); }}
                              slotProps={{ htmlInput: { style: { textAlign: "center", padding: "6px 4px", fontSize: 13 } } }}
                              sx={{ width: 64 }}
                            />
                          ) : (
                            <Typography data-cell={`${row.id}:${cell.date}`} sx={{ fontSize: 13.5, fontWeight: view.strong || view.changed ? 700 : 400, color: view.changed ? "#1D6FC2" : "#1F2937" }}>
                              {view.price == null ? t("reset") : thousands(view.price)}
                            </Typography>
                          )}
                        </Box>
                      </Tooltip>
                    );
                  })}
                </Box>
              ))}
              <Box sx={{ display: "grid", gridTemplateColumns: gridColumns, bgcolor: "#F8FAFC" }}>
                <Box sx={{ p: 1.25, fontSize: 12.5, fontWeight: 600, color: "#667085" }}>{t("occupancy")}</Box>
                {data.days.map((day) => (
                  <Box key={day.date} sx={{ py: 1.25, textAlign: "center", fontSize: 12.5, fontWeight: 600, color: day.occupancy >= HIGH_OCCUPANCY ? "#B42318" : day.occupancy >= 70 ? "#9A6518" : "#475467" }}>
                    {day.occupancy}%
                  </Box>
                ))}
              </Box>
              <Stack direction="row" gap={2.5} sx={{ px: 1.5, py: 1.25, borderTop: "1px solid #E4E7EC", fontSize: 12, color: "#667085" }}>
                <span><b>{t("legend.bold")}</b> {t("legend.boldText")}</span>
                <span><Box component="span" sx={{ display: "inline-block", width: 10, height: 10, bgcolor: "#FFF8E1", border: "1px solid #F5D77A", mr: 0.5 }} />{t("legend.holiday")}</span>
                {canEdit && <span>{t("legend.edit")}</span>}
              </Stack>
            </Box>
          )}
        </Paper>

        <Stack gap={2}>
          <Paper variant="outlined" sx={{ borderRadius: "14px", p: 2 }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
              <Typography sx={{ fontWeight: 700, color: "#163B47" }}>{t("rules.title")}</Typography>
              {canEdit && <Button size="small" startIcon={<Add />} onClick={() => { setRuleTarget(null); setRuleOpen(true); }}>{t("rules.add")}</Button>}
            </Stack>
            {rules.isLoading && <CircularProgress size={20} />}
            {rules.data?.length === 0 && <Typography sx={{ fontSize: 13, color: "#667085" }}>{t("rules.empty")}</Typography>}
            <Stack divider={<Box sx={{ borderTop: "1px solid #F2F4F7" }} />}>
              {rules.data?.map((rule) => (
                <Stack key={rule.id} direction="row" alignItems="center" gap={1} sx={{ py: 1, opacity: rule.isActive ? 1 : 0.55 }}>
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography sx={{ fontSize: 13.5, fontWeight: 600, color: "#1F2937" }} noWrap>{rule.name}</Typography>
                    <Typography sx={{ fontSize: 12, color: "#667085" }} noWrap>{conditionText(rule)}</Typography>
                  </Box>
                  <Typography sx={{ fontSize: 13.5, fontWeight: 700, color: rule.adjustmentPercent > 0 ? "#B42318" : "#246548" }}>
                    {rule.adjustmentPercent > 0 ? "+" : ""}{rule.adjustmentPercent}%
                  </Typography>
                  {canEdit && (
                    <>
                      <Switch size="small" checked={rule.isActive} onChange={() => toggleRule.mutate(rule)} />
                      <IconButton size="small" onClick={() => { setRuleTarget(rule); setRuleOpen(true); }}><EditOutlined sx={{ fontSize: 17 }} /></IconButton>
                      <IconButton size="small" onClick={() => window.confirm(t("rules.confirmDelete", { name: rule.name })) && deleteRule.mutate(rule)}><DeleteOutline sx={{ fontSize: 17 }} /></IconButton>
                    </>
                  )}
                </Stack>
              ))}
            </Stack>
            <Typography sx={{ mt: 1, fontSize: 12, color: "#667085" }}>{t("rules.hint")}</Typography>
          </Paper>

          {busyDays.length > 0 && (
            <Paper variant="outlined" sx={{ borderRadius: "14px", p: 2, bgcolor: "#FFFBEB", borderColor: "#F5D77A" }}>
              <Stack direction="row" gap={1} alignItems="flex-start">
                <LightbulbOutlined sx={{ color: "#9A6518", fontSize: 20, mt: 0.2 }} />
                <Box>
                  <Typography sx={{ fontWeight: 700, color: "#7A4F0F", fontSize: 14 }}>{t("suggestion.title")}</Typography>
                  <Typography sx={{ fontSize: 13, color: "#7A4F0F", mt: 0.5 }}>
                    {t("suggestion.text", { dates: busyDays.map((day) => dayjs(day.date).format("DD/MM")).join(", "), percent: HIGH_OCCUPANCY })}
                  </Typography>
                  {canEdit && <Button size="small" sx={{ mt: 1 }} variant="outlined" color="warning" onClick={suggest}>{t("suggestion.apply")}</Button>}
                </Box>
              </Stack>
            </Paper>
          )}
        </Stack>
      </Box>

      <BulkEditDialog
        open={bulkOpen}
        roomTypes={data?.roomTypes ?? []}
        preset={bulkPreset}
        submitting={bulk.isPending}
        onClose={() => setBulkOpen(false)}
        onSubmit={(body) => bulk.mutate(body)}
      />
      <RuleDialog open={ruleOpen} rule={ruleTarget} submitting={saveRule.isPending} onClose={() => setRuleOpen(false)} onSubmit={(body) => saveRule.mutate(body)} />
      <GlobalSnackbar alert={alert} closeSnackbar={closeSnackbar} />
    </Box>
  );
};

export default PricingPage;
