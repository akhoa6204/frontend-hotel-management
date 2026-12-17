import type {
  EmailTemplate,
  EmailTemplateSettings,
  EmailTemplateType,
} from "@constant/response/SettingsResponse";
import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { StaffSettingService } from "@services/staff/setting.service";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { apiErrorMessage } from "@utils/apiError";
import { NumberSetting, SettingRow, SettingsSection, ToggleSetting } from "./fields";

interface Props {
  value: EmailTemplateSettings;
  onChange: (value: EmailTemplateSettings) => void;
}

type Key = keyof EmailTemplateSettings;

const TYPES: Record<Key, EmailTemplateType> = {
  arrivalReminder: "ARRIVAL_REMINDER",
  cancellation: "CANCELLATION",
  reviewInvite: "REVIEW_INVITE",
};

const VARIABLES: Record<Key, string[]> = {
  arrivalReminder: ["guestName", "bookingCode", "roomType", "checkIn", "checkOut", "checkInTime", "bookingLink", "hotelName", "hotelPhone"],
  cancellation: ["guestName", "bookingCode", "roomType", "checkIn", "checkOut", "cancelReason", "hotelName", "hotelPhone"],
  reviewInvite: ["guestName", "bookingCode", "roomType", "checkIn", "checkOut", "reviewLink", "hotelName", "hotelPhone"],
};

const inputSx = { "& .MuiOutlinedInput-root": { bgcolor: "#FFFFFF", borderRadius: "8px" } } as const;

const EmailTemplatesSection = ({ value, onChange }: Props) => {
  const { t } = useTranslation("settings");
  const [preview, setPreview] = useState<{ subject: string; html: string } | null>(null);
  const [previewError, setPreviewError] = useState<string | null>(null);

  const mPreview = useMutation({
    mutationFn: (key: Key) =>
      StaffSettingService.previewEmail({ type: TYPES[key], subject: value[key].subject, body: value[key].body }),
    onSuccess: (result) => setPreview(result),
    onError: (error) => setPreviewError(apiErrorMessage(error, t("emailTemplates.previewFailed"))),
  });

  const setTemplate = <K extends Key>(key: K, patch: Partial<EmailTemplateSettings[K]>) =>
    onChange({ ...value, [key]: { ...value[key], ...patch } });

  const insertVariable = (key: Key, variable: string) =>
    setTemplate(key, { body: `${value[key].body}{{${variable}}}` } as Partial<EmailTemplate>);

  return (
    <>
      <Typography sx={{ color: "#667085", fontSize: 13 }}>{t("emailTemplates.intro")}</Typography>
      {(Object.keys(TYPES) as Key[]).map((key) => {
        const template = value[key];
        return (
          <SettingsSection
            key={key}
            title={t(`emailTemplates.types.${key}.title`)}
            description={t(`emailTemplates.types.${key}.hint`)}
          >
            <ToggleSetting
              label={t("emailTemplates.enabled")}
              checked={template.enabled}
              onChange={(enabled) => setTemplate(key, { enabled })}
            />
            {key === "arrivalReminder" && (
              <SettingRow label={t("emailTemplates.daysBefore")}>
                <NumberSetting
                  value={value.arrivalReminder.daysBefore}
                  min={1}
                  max={7}
                  suffix={t("emailTemplates.days")}
                  inputLabel={t("emailTemplates.daysBefore")}
                  onChange={(daysBefore) => setTemplate("arrivalReminder", { daysBefore })}
                />
              </SettingRow>
            )}
            {key === "reviewInvite" && (
              <SettingRow label={t("emailTemplates.daysAfter")}>
                <NumberSetting
                  value={value.reviewInvite.daysAfter}
                  min={0}
                  max={7}
                  suffix={t("emailTemplates.days")}
                  inputLabel={t("emailTemplates.daysAfter")}
                  onChange={(daysAfter) => setTemplate("reviewInvite", { daysAfter })}
                />
              </SettingRow>
            )}
            <TextField
              label={t("emailTemplates.subject")}
              size="small"
              fullWidth
              value={template.subject}
              inputProps={{ maxLength: 200 }}
              onChange={(event) => setTemplate(key, { subject: event.target.value } as Partial<EmailTemplate>)}
              sx={inputSx}
            />
            <TextField
              label={t("emailTemplates.body")}
              fullWidth
              multiline
              minRows={6}
              maxRows={16}
              value={template.body}
              inputProps={{ maxLength: 5000 }}
              helperText={`${template.body.length}/5000`}
              onChange={(event) => setTemplate(key, { body: event.target.value } as Partial<EmailTemplate>)}
              sx={inputSx}
            />
            <Box>
              <Typography sx={{ color: "#475467", fontSize: 12.5, fontWeight: 600, mb: 0.75 }}>
                {t("emailTemplates.variables")}
              </Typography>
              <Stack direction="row" flexWrap="wrap" gap={0.75}>
                {VARIABLES[key].map((variable) => (
                  <Chip
                    key={variable}
                    size="small"
                    variant="outlined"
                    label={`{{${variable}}}`}
                    onClick={() => insertVariable(key, variable)}
                    sx={{ fontFamily: "monospace", fontSize: 12 }}
                  />
                ))}
              </Stack>
            </Box>
            <Stack direction="row" justifyContent="flex-end">
              <Button
                variant="outlined"
                size="small"
                disabled={mPreview.isPending}
                onClick={() => {
                  setPreviewError(null);
                  mPreview.mutate(key);
                }}
                sx={{ borderRadius: "8px" }}
              >
                {t("emailTemplates.preview")}
              </Button>
            </Stack>
            {previewError && mPreview.variables === key && (
              <Typography sx={{ color: "#B42318", fontSize: 12.5 }}>{previewError}</Typography>
            )}
          </SettingsSection>
        );
      })}

      <Dialog open={Boolean(preview)} onClose={() => setPreview(null)} maxWidth="md" fullWidth>
        <DialogTitle sx={{ fontSize: 16, fontWeight: 700 }}>
          {t("emailTemplates.previewTitle")}
          {preview && (
            <Typography sx={{ mt: 0.5, color: "#475467", fontSize: 13.5 }}>{preview.subject}</Typography>
          )}
        </DialogTitle>
        <DialogContent dividers sx={{ p: 0 }}>
          {preview && (
            <Box
              component="iframe"
              title={t("emailTemplates.previewTitle")}
              sandbox=""
              srcDoc={preview.html}
              sx={{ border: 0, width: "100%", height: "60vh", display: "block" }}
            />
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPreview(null)}>{t("emailTemplates.close")}</Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default EmailTemplatesSection;
