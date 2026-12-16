import type { BookingPolicySettings } from "@constant/response/SettingsResponse";
import { useTranslation } from "react-i18next";
import { NumberSetting, SettingRow, SettingsSection, TextSetting, ToggleSetting } from "./fields";

interface Props {
  value: BookingPolicySettings;
  onChange: (value: BookingPolicySettings) => void;
}

const BookingPolicySection = ({ value, onChange }: Props) => {
  const { t } = useTranslation("settings");
  const set = <K extends keyof BookingPolicySettings>(key: K, next: BookingPolicySettings[K]) =>
    onChange({ ...value, [key]: next });
  const setLate = (patch: Partial<BookingPolicySettings["lateCheckOut"]>) =>
    set("lateCheckOut", { ...value.lateCheckOut, ...patch });
  const setChildren = (patch: Partial<BookingPolicySettings["children"]>) =>
    set("children", { ...value.children, ...patch });

  return (
    <>
      <SettingsSection title={t("policy.times.title")} description={t("policy.times.description")}>
        <SettingRow label={t("policy.times.checkIn")}>
          <TextSetting type="time" value={value.checkInTime} onChange={(v) => set("checkInTime", v)} inputLabel={t("policy.times.checkIn")} />
        </SettingRow>
        <SettingRow label={t("policy.times.checkOut")}>
          <TextSetting type="time" value={value.checkOutTime} onChange={(v) => set("checkOutTime", v)} inputLabel={t("policy.times.checkOut")} />
        </SettingRow>
        <SettingRow label={t("policy.times.lateFee")} hint={t("policy.times.lateFeeHint")}>
          <NumberSetting value={value.lateCheckOut.feePercent} max={100} suffix="%" onChange={(v) => setLate({ feePercent: v })} inputLabel={t("policy.times.lateFee")} />
        </SettingRow>
        <SettingRow label={t("policy.times.lateUntil")}>
          <TextSetting type="time" value={value.lateCheckOut.until} onChange={(v) => setLate({ until: v })} inputLabel={t("policy.times.lateUntil")} />
        </SettingRow>
        <SettingRow label={t("policy.times.fullNightAfter")} hint={t("policy.times.fullNightAfterHint")}>
          <TextSetting type="time" value={value.lateCheckOut.fullNightAfter} onChange={(v) => setLate({ fullNightAfter: v })} inputLabel={t("policy.times.fullNightAfter")} />
        </SettingRow>
      </SettingsSection>

      <SettingsSection title={t("policy.hold.title")} description={t("policy.hold.description")}>
        <SettingRow label={t("policy.hold.deposit")} hint={t("policy.hold.depositHint")}>
          <NumberSetting value={value.depositPercent} max={100} suffix="%" onChange={(v) => set("depositPercent", v)} inputLabel={t("policy.hold.deposit")} />
        </SettingRow>
        <SettingRow label={t("policy.hold.holdUntil")} hint={t("policy.hold.holdUntilHint")}>
          <TextSetting type="time" value={value.holdWithoutDepositUntil} onChange={(v) => set("holdWithoutDepositUntil", v)} inputLabel={t("policy.hold.holdUntil")} />
        </SettingRow>
        <ToggleSetting label={t("policy.hold.autoCancel")} checked={value.autoCancelUnpaidHold} onChange={(v) => set("autoCancelUnpaidHold", v)} />
      </SettingsSection>

      <SettingsSection title={t("policy.cancel.title")} description={t("policy.cancel.description")}>
        <SettingRow label={t("policy.cancel.freeBefore")} hint={t("policy.cancel.freeBeforeHint")}>
          <NumberSetting value={value.freeCancellationHours} suffix={t("units.hours")} onChange={(v) => set("freeCancellationHours", v)} inputLabel={t("policy.cancel.freeBefore")} />
        </SettingRow>
        <SettingRow label={t("policy.cancel.lateMax")} hint={t("policy.cancel.lateMaxHint")}>
          <NumberSetting value={value.lateCancellationMaxNights} suffix={t("units.nights")} onChange={(v) => set("lateCancellationMaxNights", v)} inputLabel={t("policy.cancel.lateMax")} />
        </SettingRow>
        <SettingRow label={t("policy.cancel.noShowAt")} hint={t("policy.cancel.noShowAtHint")}>
          <TextSetting type="time" value={value.noShowAt} onChange={(v) => set("noShowAt", v)} inputLabel={t("policy.cancel.noShowAt")} />
        </SettingRow>
        <ToggleSetting
          label={t("policy.cancel.refundApproval")}
          hint={t("policy.cancel.refundApprovalHint")}
          checked={value.refundOutsidePolicyRequiresApproval}
          onChange={(v) => set("refundOutsidePolicyRequiresApproval", v)}
        />
      </SettingsSection>

      <SettingsSection title={t("policy.guests.title")} description={t("policy.guests.description")}>
        <SettingRow label={t("policy.guests.freeUnder")}>
          <NumberSetting value={value.children.freeUnderAge} suffix={t("units.years")} onChange={(v) => setChildren({ freeUnderAge: v })} inputLabel={t("policy.guests.freeUnder")} />
        </SettingRow>
        <SettingRow label={t("policy.guests.discountedUnder")}>
          <NumberSetting value={value.children.discountedUnderAge} suffix={t("units.years")} onChange={(v) => setChildren({ discountedUnderAge: v })} inputLabel={t("policy.guests.discountedUnder")} />
        </SettingRow>
        <SettingRow label={t("policy.guests.breakfast")}>
          <NumberSetting value={value.children.discountedBreakfastPercent} max={100} suffix="%" onChange={(v) => setChildren({ discountedBreakfastPercent: v })} inputLabel={t("policy.guests.breakfast")} />
        </SettingRow>
        <SettingRow label={t("policy.guests.extraBed")}>
          <NumberSetting value={value.extraBedPrice} step={10000} suffix={t("units.vndPerNight")} onChange={(v) => set("extraBedPrice", v)} inputLabel={t("policy.guests.extraBed")} />
        </SettingRow>
        <ToggleSetting label={t("policy.guests.idBooker")} checked={value.requireIdForBooker} onChange={(v) => set("requireIdForBooker", v)} />
        <ToggleSetting label={t("policy.guests.idCompanions")} checked={value.requireIdForCompanions} onChange={(v) => set("requireIdForCompanions", v)} />
      </SettingsSection>

      <SettingsSection title={t("policy.checkout.title")}>
        <ToggleSetting
          label={t("policy.checkout.inspection")}
          hint={t("policy.checkout.inspectionHint")}
          checked={value.requireInspectionBeforeCheckout}
          onChange={(v) => set("requireInspectionBeforeCheckout", v)}
        />
        <ToggleSetting
          label={t("policy.checkout.waiver")}
          hint={t("policy.checkout.waiverHint")}
          checked={value.waiverRequiresApproval}
          onChange={(v) => set("waiverRequiresApproval", v)}
        />
      </SettingsSection>
    </>
  );
};

export default BookingPolicySection;
