import type { TaxFeeSettings } from "@constant/response/SettingsResponse";
import { Box, MenuItem, Stack, TextField, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import { NumberSetting, SettingRow, SettingsSection, TextSetting } from "./fields";
import { calculateTaxAndFees, formatVnd } from "../utils";

interface Props {
  value: TaxFeeSettings;
  onChange: (value: TaxFeeSettings) => void;
}

const EXAMPLE_AMOUNT = 1_000_000;

const TaxFeeSection = ({ value, onChange }: Props) => {
  const { t } = useTranslation("settings");
  const set = <K extends keyof TaxFeeSettings>(key: K, next: TaxFeeSettings[K]) => onChange({ ...value, [key]: next });
  const setInvoice = (patch: Partial<TaxFeeSettings["eInvoice"]>) => set("eInvoice", { ...value.eInvoice, ...patch });
  const optional = (text: string) => (text.trim() === "" ? null : text);
  const example = calculateTaxAndFees(EXAMPLE_AMOUNT, value);

  const line = (label: string, amount: number, strong = false) => (
    <Stack direction="row" justifyContent="space-between">
      <Typography sx={{ fontSize: 13.5, color: strong ? "#163B47" : "#475467", fontWeight: strong ? 700 : 500 }}>{label}</Typography>
      <Typography sx={{ fontSize: 13.5, color: "#163B47", fontWeight: strong ? 700 : 600 }}>{formatVnd(amount)}</Typography>
    </Stack>
  );

  return (
    <>
      <SettingsSection title={t("tax.title")} description={t("tax.description")}>
        <SettingRow label={t("tax.vat")}>
          <NumberSetting value={value.vatPercent} max={100} step={0.5} suffix="%" onChange={(v) => set("vatPercent", v)} inputLabel={t("tax.vat")} />
        </SettingRow>
        <SettingRow label={t("tax.serviceCharge")}>
          <NumberSetting value={value.serviceChargePercent} max={100} step={0.5} suffix="%" onChange={(v) => set("serviceChargePercent", v)} inputLabel={t("tax.serviceCharge")} />
        </SettingRow>
        <SettingRow label={t("tax.vatBase")}>
          <TextField
            select
            fullWidth
            size="small"
            value={value.vatBase}
            onChange={(event) => set("vatBase", event.target.value as TaxFeeSettings["vatBase"])}
            inputProps={{ "aria-label": t("tax.vatBase") }}
            sx={{ "& .MuiOutlinedInput-root": { bgcolor: "#FFFFFF", borderRadius: "8px" } }}
          >
            <MenuItem value="AMOUNT_PLUS_SERVICE">{t("tax.vatBases.AMOUNT_PLUS_SERVICE")}</MenuItem>
            <MenuItem value="AMOUNT">{t("tax.vatBases.AMOUNT")}</MenuItem>
          </TextField>
        </SettingRow>
        <SettingRow label={t("tax.rounding")}>
          <NumberSetting value={value.roundingUnit} min={1} suffix="₫" onChange={(v) => set("roundingUnit", v)} inputLabel={t("tax.rounding")} />
        </SettingRow>
        <Box sx={{ p: 2, borderRadius: "10px", bgcolor: "#F5F8F9", border: "1px dashed #D0D5DD" }}>
          <Typography sx={{ fontSize: 12.5, color: "#667085", mb: 1, fontWeight: 600 }}>{t("tax.example.title")}</Typography>
          <Stack spacing={0.75}>
            {line(t("tax.example.amount"), EXAMPLE_AMOUNT)}
            {line(t("tax.example.service", { percent: value.serviceChargePercent }), example.serviceCharge)}
            {line(t("tax.example.vat", { percent: value.vatPercent, base: formatVnd(example.vatBase) }), example.vat)}
            {line(t("tax.example.total"), example.total, true)}
          </Stack>
        </Box>
        <Typography sx={{ fontSize: 12.5, color: "#667085" }}>{t("tax.exempt")}</Typography>
      </SettingsSection>

      <SettingsSection title={t("tax.eInvoice.title")} description={t("tax.eInvoice.description")}>
        <SettingRow label={t("tax.eInvoice.template")}>
          <TextSetting value={value.eInvoice.templateCode} placeholder="1C26TDS" onChange={(v) => setInvoice({ templateCode: optional(v) })} inputLabel={t("tax.eInvoice.template")} />
        </SettingRow>
        <SettingRow label={t("tax.eInvoice.provider")}>
          <TextSetting value={value.eInvoice.provider} placeholder="VNPT Invoice" onChange={(v) => setInvoice({ provider: optional(v) })} inputLabel={t("tax.eInvoice.provider")} />
        </SettingRow>
      </SettingsSection>
    </>
  );
};

export default TaxFeeSection;
