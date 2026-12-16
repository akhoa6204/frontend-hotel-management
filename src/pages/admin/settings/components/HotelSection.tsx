import type { HotelSettings } from "@constant/response/SettingsResponse";
import { useTranslation } from "react-i18next";
import { SettingRow, SettingsSection, TextSetting } from "./fields";

interface Props {
  value: HotelSettings;
  onChange: (value: HotelSettings) => void;
}

const HotelSection = ({ value, onChange }: Props) => {
  const { t } = useTranslation("settings");
  const set = <K extends keyof HotelSettings>(key: K, next: HotelSettings[K]) => onChange({ ...value, [key]: next });
  const optional = (text: string) => (text.trim() === "" ? null : text);

  return (
    <>
      <SettingsSection title={t("hotel.general.title")} description={t("hotel.general.description")}>
        <SettingRow label={t("hotel.name")}>
          <TextSetting value={value.name} onChange={(v) => set("name", v)} inputLabel={t("hotel.name")} />
        </SettingRow>
        <SettingRow label={t("hotel.taxCode")}>
          <TextSetting value={value.taxCode} onChange={(v) => set("taxCode", optional(v))} inputLabel={t("hotel.taxCode")} />
        </SettingRow>
        <SettingRow label={t("hotel.address")}>
          <TextSetting value={value.address} onChange={(v) => set("address", v)} inputLabel={t("hotel.address")} />
        </SettingRow>
        <SettingRow label={t("hotel.phone")}>
          <TextSetting value={value.phone} onChange={(v) => set("phone", v)} inputLabel={t("hotel.phone")} />
        </SettingRow>
        <SettingRow label={t("hotel.email")}>
          <TextSetting type="email" value={value.email} onChange={(v) => set("email", v)} inputLabel={t("hotel.email")} />
        </SettingRow>
      </SettingsSection>
      <SettingsSection title={t("hotel.logo.title")} description={t("hotel.logo.description")}>
        <SettingRow label={t("hotel.logo.url")} hint={t("hotel.logo.hint")}>
          <TextSetting
            value={value.logoUrl}
            placeholder="https://"
            onChange={(v) => set("logoUrl", optional(v))}
            inputLabel={t("hotel.logo.url")}
          />
        </SettingRow>
      </SettingsSection>
    </>
  );
};

export default HotelSection;
