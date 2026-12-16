import { useEffect, useState } from "react";
import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  InputAdornment,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";
import { useTranslation } from "react-i18next";
import type { PricingChannel, PricingRule, PricingRuleRequest, PricingRuleType } from "@constant/response/PricingResponse";
import { WEEKDAYS } from "../utils";

const TYPES: PricingRuleType[] = ["EARLY_BIRD", "LAST_MINUTE", "LONG_STAY", "WEEKEND", "SEASON"];
const CHANNELS: PricingChannel[] = ["WEBSITE", "FRONT_DESK", "OTA"];
const DEFAULTS: Record<PricingRuleType, { adjustment: number; conditions: Record<string, unknown> }> = {
  EARLY_BIRD: { adjustment: -10, conditions: { daysBefore: 30 } },
  LAST_MINUTE: { adjustment: -12, conditions: { withinHours: 48, occupancyBelow: 50 } },
  LONG_STAY: { adjustment: -10, conditions: { minNights: 3 } },
  WEEKEND: { adjustment: 15, conditions: { weekdays: [5, 6] } },
  SEASON: { adjustment: 30, conditions: { from: "", to: "" } },
};

interface Props {
  open: boolean;
  rule: PricingRule | null;
  submitting: boolean;
  onClose: () => void;
  onSubmit: (body: PricingRuleRequest) => void;
}

const RuleDialog = ({ open, rule, submitting, onClose, onSubmit }: Props) => {
  const { t } = useTranslation(["pricing", "common"]);
  const [name, setName] = useState("");
  const [type, setType] = useState<PricingRuleType>("EARLY_BIRD");
  const [adjustment, setAdjustment] = useState("-10");
  const [conditions, setConditions] = useState<Record<string, unknown>>(DEFAULTS.EARLY_BIRD.conditions);
  const [channels, setChannels] = useState<PricingChannel[]>(["WEBSITE", "FRONT_DESK"]);

  useEffect(() => {
    if (!open) return;
    setName(rule?.name ?? "");
    setType(rule?.type ?? "EARLY_BIRD");
    setAdjustment(String(rule?.adjustmentPercent ?? DEFAULTS.EARLY_BIRD.adjustment));
    setConditions(rule?.conditions ?? DEFAULTS.EARLY_BIRD.conditions);
    setChannels(rule?.channels ?? ["WEBSITE", "FRONT_DESK"]);
  }, [open, rule]);

  const changeType = (next: PricingRuleType) => {
    setType(next);
    setAdjustment(String(DEFAULTS[next].adjustment));
    setConditions(DEFAULTS[next].conditions);
  };
  const setCondition = (key: string, value: unknown) => setConditions((prev) => ({ ...prev, [key]: value }));
  const num = (key: string) => String(conditions[key] ?? "");
  const weekdays = (conditions.weekdays as number[] | undefined) ?? [];
  const adj = Number(adjustment);
  const conditionsOk = type === "SEASON" ? Boolean(conditions.from && conditions.to && String(conditions.to) >= String(conditions.from)) : type === "WEEKEND" ? weekdays.length > 0 : Object.values(conditions).every((v) => Number(v) > 0);
  const canSave = name.trim() && Number.isFinite(adj) && adj !== 0 && conditionsOk && channels.length > 0 && !submitting;

  const submit = () => {
    const cleaned = Object.fromEntries(Object.entries(conditions).map(([k, v]) => [k, typeof v === "string" && /^\d+$/.test(v) ? Number(v) : v]));
    onSubmit({ name: name.trim(), type, adjustmentPercent: adj, conditions: cleaned, channels });
  };

  const numberField = (key: string, label: string, unit: string) => (
    <TextField size="small" label={label} value={num(key)} onChange={(e) => setCondition(key, e.target.value.replace(/\D/g, ""))} slotProps={{ input: { endAdornment: <InputAdornment position="end">{unit}</InputAdornment> } }} />
  );

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle sx={{ fontWeight: 700, color: "#163B47" }}>{rule ? t("rules.editTitle") : t("rules.addTitle")}</DialogTitle>
      <DialogContent dividers>
        <Stack gap={2.25}>
          <TextField size="small" label={t("rules.name")} value={name} onChange={(e) => setName(e.target.value)} placeholder={t("rules.namePlaceholder")} />
          {!rule && (
            <Box>
              <Typography sx={{ fontSize: 12.5, color: "#667085", mb: 0.75 }}>{t("rules.type")}</Typography>
              <Stack direction="row" gap={1} flexWrap="wrap">
                {TYPES.map((key) => (
                  <Chip key={key} label={t(`types.${key}`)} onClick={() => changeType(key)} color={type === key ? "primary" : "default"} variant={type === key ? "filled" : "outlined"} />
                ))}
              </Stack>
            </Box>
          )}
          <Box>
            <Typography sx={{ fontSize: 12.5, color: "#667085", mb: 0.75 }}>{t("rules.condition")}</Typography>
            {type === "EARLY_BIRD" && numberField("daysBefore", t("rules.daysBefore"), t("rules.units.days"))}
            {type === "LONG_STAY" && numberField("minNights", t("rules.minNights"), t("rules.units.nights"))}
            {type === "LAST_MINUTE" && (
              <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2 }}>
                {numberField("withinHours", t("rules.withinHours"), t("rules.units.hours"))}
                {numberField("occupancyBelow", t("rules.occupancyBelow"), "%")}
              </Box>
            )}
            {type === "WEEKEND" && (
              <Stack direction="row" gap={0.75} flexWrap="wrap">
                {WEEKDAYS.map((day) => (
                  <Chip key={day} size="small" label={t(`weekdays.${day}`)} onClick={() => setCondition("weekdays", weekdays.includes(day) ? weekdays.filter((d) => d !== day) : [...weekdays, day])} color={weekdays.includes(day) ? "primary" : "default"} variant={weekdays.includes(day) ? "filled" : "outlined"} />
                ))}
              </Stack>
            )}
            {type === "SEASON" && (
              <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2 }}>
                <TextField type="date" size="small" label={t("bulk.from")} value={num("from")} onChange={(e) => setCondition("from", e.target.value)} slotProps={{ inputLabel: { shrink: true } }} />
                <TextField type="date" size="small" label={t("bulk.to")} value={num("to")} onChange={(e) => setCondition("to", e.target.value)} slotProps={{ inputLabel: { shrink: true } }} />
              </Box>
            )}
          </Box>
          <TextField
            size="small"
            label={t("rules.adjustment")}
            value={adjustment}
            onChange={(e) => setAdjustment(e.target.value.replace(/[^\d.-]/g, ""))}
            helperText={t("rules.adjustmentHint")}
            slotProps={{ input: { endAdornment: <InputAdornment position="end">%</InputAdornment> } }}
          />
          <Box>
            <Typography sx={{ fontSize: 12.5, color: "#667085", mb: 0.75 }}>{t("rules.channels")}</Typography>
            <ToggleButtonGroup size="small" value={channels} onChange={(_, next: PricingChannel[]) => setChannels(next)}>
              {CHANNELS.map((channel) => <ToggleButton key={channel} value={channel}>{t(`channels.${channel}`)}</ToggleButton>)}
            </ToggleButtonGroup>
          </Box>
          <Typography sx={{ fontSize: 12.5, color: "#667085" }}>{t("rules.hint")}</Typography>
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose}>{t("actions.cancel", { ns: "common" })}</Button>
        <Button variant="contained" disabled={!canSave} onClick={submit}>{t("rules.save")}</Button>
      </DialogActions>
    </Dialog>
  );
};

export default RuleDialog;
