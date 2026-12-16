import type { PaymentMethodKey, PaymentSettings } from "@constant/response/SettingsResponse";
import { useTranslation } from "react-i18next";
import { NumberSetting, SettingRow, SettingsSection, ToggleSetting } from "./fields";

interface Props {
  value: PaymentSettings;
  onChange: (value: PaymentSettings) => void;
}

const METHODS: PaymentMethodKey[] = ["CASH", "TRANSFER", "CARD", "ONLINE"];

const PaymentSection = ({ value, onChange }: Props) => {
  const { t } = useTranslation("settings");
  const set = <K extends keyof PaymentSettings>(key: K, next: PaymentSettings[K]) => onChange({ ...value, [key]: next });

  return (
    <>
      <SettingsSection title={t("payment.methods.title")} description={t("payment.methods.description")}>
        {METHODS.map((method) => (
          <ToggleSetting
            key={method}
            label={t(`payment.methods.${method}.label`)}
            hint={t(`payment.methods.${method}.hint`)}
            checked={value.methods[method]}
            onChange={(checked) => set("methods", { ...value.methods, [method]: checked })}
          />
        ))}
      </SettingsSection>
      <SettingsSection title={t("payment.cash.title")}>
        <SettingRow label={t("payment.cash.float")} hint={t("payment.cash.floatHint")}>
          <NumberSetting value={value.cashFloat} step={100000} suffix="₫" onChange={(v) => set("cashFloat", v)} inputLabel={t("payment.cash.float")} />
        </SettingRow>
        <SettingRow label={t("payment.cash.variance")} hint={t("payment.cash.varianceHint")}>
          <NumberSetting value={value.allowedCashVariance} step={1000} suffix="₫" onChange={(v) => set("allowedCashVariance", v)} inputLabel={t("payment.cash.variance")} />
        </SettingRow>
      </SettingsSection>
    </>
  );
};

export default PaymentSection;
