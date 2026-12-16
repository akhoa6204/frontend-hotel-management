import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";
import { useTranslation } from "react-i18next";
import StaffPricingService from "@services/staff/pricing.service";
import type { BulkRatesRequest, BulkRatesResult } from "@constant/response/PricingResponse";

import { WEEKDAYS } from "../utils";

export interface BulkPreset {
  roomTypeIds?: number[];
  from?: string;
  to?: string;
  mode?: BulkRatesRequest["mode"];
  value?: number;
}

interface Props {
  open: boolean;
  roomTypes: { id: number; name: string }[];
  preset: BulkPreset | null;
  submitting: boolean;
  onClose: () => void;
  onSubmit: (body: BulkRatesRequest) => void;
}

const BulkEditDialog = ({ open, roomTypes, preset, submitting, onClose, onSubmit }: Props) => {
  const { t } = useTranslation(["pricing", "common"]);
  const [ids, setIds] = useState<number[]>([]);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [weekdays, setWeekdays] = useState<number[]>(WEEKDAYS);
  const [mode, setMode] = useState<BulkRatesRequest["mode"]>("PERCENT");
  const [value, setValue] = useState("");
  const [preview, setPreview] = useState<BulkRatesResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setIds(preset?.roomTypeIds ?? []);
    setFrom(preset?.from ?? "");
    setTo(preset?.to ?? "");
    setWeekdays(WEEKDAYS);
    setMode(preset?.mode ?? "PERCENT");
    setValue(preset?.value != null ? String(preset.value) : "");
    setPreview(null);
  }, [open, preset]);

  const numeric = Number(value.replace(/[^\d.-]/g, ""));
  const ready = ids.length > 0 && from && to && to >= from && weekdays.length > 0 && value.trim() !== "" && Number.isFinite(numeric) && numeric !== 0;
  const body: BulkRatesRequest = { roomTypeIds: ids, from, to, weekdays, mode, value: numeric };

  // Live preview of how many nights change and the new prices.
  useEffect(() => {
    if (!open || !ready) {
      setPreview(null);
      return;
    }
    const timer = window.setTimeout(() => {
      StaffPricingService.bulk({ ...body, preview: true })
        .then((result) => { setPreview(result); setError(null); })
        .catch((e) => { setPreview(null); setError(e?.response?.data?.message ?? e?.message ?? null); });
    }, 300);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, ids, from, to, weekdays, mode, value]);

  const toggle = <T,>(list: T[], item: T) => (list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle sx={{ fontWeight: 700, color: "#163B47" }}>{t("bulk.title")}</DialogTitle>
      <DialogContent dividers>
        <Stack gap={2.25}>
          <Box>
            <Typography sx={{ fontSize: 12.5, color: "#667085", mb: 0.75 }}>{t("bulk.roomTypes")}</Typography>
            <Stack direction="row" gap={1} flexWrap="wrap">
              {roomTypes.map((type) => (
                <Chip key={type.id} label={type.name} onClick={() => setIds(toggle(ids, type.id))} color={ids.includes(type.id) ? "primary" : "default"} variant={ids.includes(type.id) ? "filled" : "outlined"} />
              ))}
            </Stack>
          </Box>
          <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2 }}>
            <TextField type="date" size="small" label={t("bulk.from")} value={from} onChange={(e) => setFrom(e.target.value)} slotProps={{ inputLabel: { shrink: true } }} />
            <TextField type="date" size="small" label={t("bulk.to")} value={to} onChange={(e) => setTo(e.target.value)} slotProps={{ inputLabel: { shrink: true } }} />
          </Box>
          <Box>
            <Typography sx={{ fontSize: 12.5, color: "#667085", mb: 0.75 }}>{t("bulk.weekdays")}</Typography>
            <Stack direction="row" gap={0.75} flexWrap="wrap">
              {WEEKDAYS.map((day) => (
                <Chip key={day} size="small" label={t(`weekdays.${day}`)} onClick={() => setWeekdays(toggle(weekdays, day))} color={weekdays.includes(day) ? "primary" : "default"} variant={weekdays.includes(day) ? "filled" : "outlined"} />
              ))}
            </Stack>
          </Box>
          <Box>
            <Typography sx={{ fontSize: 12.5, color: "#667085", mb: 0.75 }}>{t("bulk.mode")}</Typography>
            <ToggleButtonGroup exclusive size="small" value={mode} onChange={(_, next: BulkRatesRequest["mode"] | null) => next && setMode(next)}>
              <ToggleButton value="FIXED">{t("bulk.modes.FIXED")}</ToggleButton>
              <ToggleButton value="PERCENT">{t("bulk.modes.PERCENT")}</ToggleButton>
              <ToggleButton value="AMOUNT">{t("bulk.modes.AMOUNT")}</ToggleButton>
            </ToggleButtonGroup>
          </Box>
          <TextField size="small" label={t("bulk.value")} value={value} onChange={(e) => setValue(e.target.value)} helperText={t(`bulk.valueHint.${mode}`)} />
          {preview && (
            <Box sx={{ p: 1.5, borderRadius: "10px", bgcolor: "#F8FAFC", border: "1px solid #E4E7EC" }}>
              {preview.samples.map((sample) => (
                <Stack key={sample.roomTypeId} direction="row" justifyContent="space-between" sx={{ py: 0.4 }}>
                  <Typography sx={{ fontSize: 13.5 }}>{sample.name}</Typography>
                  <Typography sx={{ fontSize: 13.5 }}>
                    {sample.basePrice.toLocaleString("vi-VN")} → <b>{sample.newPrice.toLocaleString("vi-VN")} ₫</b>
                  </Typography>
                </Stack>
              ))}
              <Stack direction="row" justifyContent="space-between" sx={{ pt: 0.75, mt: 0.75, borderTop: "1px solid #E4E7EC" }}>
                <Typography sx={{ fontSize: 13.5, color: "#475467" }}>{t("bulk.cells")}</Typography>
                <Typography sx={{ fontSize: 13.5, fontWeight: 700 }}>{preview.changed}</Typography>
              </Stack>
            </Box>
          )}
          {error && <Alert severity="error">{error}</Alert>}
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose}>{t("actions.cancel", { ns: "common" })}</Button>
        <Button variant="contained" disabled={!ready || !preview || preview.changed === 0 || submitting} onClick={() => onSubmit(body)}>
          {t("bulk.submit", { count: preview?.changed ?? 0 })}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default BulkEditDialog;
