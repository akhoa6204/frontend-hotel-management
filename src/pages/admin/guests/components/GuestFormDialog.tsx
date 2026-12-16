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
import { useNavigate } from "react-router-dom";
import StaffGuestService from "@services/staff/guest.service";
import type { Guest, GuestDuplicate, GuestIdType, GuestRequest, GuestTag } from "@constant/response/GuestResponse";

const TAGS: GuestTag[] = ["VIP", "CORPORATE", "BLACKLIST"];

type FormState = {
  fullName: string;
  phone: string;
  email: string;
  idType: GuestIdType;
  idNumber: string;
  dob: string;
  nationality: string;
  address: string;
  tags: GuestTag[];
  note: string;
};

const fromGuest = (guest?: Guest | null): FormState => ({
  fullName: guest?.fullName ?? "",
  phone: guest?.phone ?? "",
  email: guest?.email ?? "",
  idType: guest?.idType ?? "CCCD",
  idNumber: guest?.idNumber ?? "",
  dob: guest?.dob ?? "",
  nationality: guest?.nationality ?? "Việt Nam",
  address: guest?.address ?? "",
  tags: guest?.tags ?? [],
  note: guest?.note ?? "",
});

const orNull = (value: string) => (value.trim() ? value.trim() : null);

interface Props {
  open: boolean;
  guest?: Guest | null;
  submitting: boolean;
  onClose: () => void;
  onSubmit: (body: GuestRequest) => void;
}

const GuestFormDialog = ({ open, guest, submitting, onClose, onSubmit }: Props) => {
  const { t } = useTranslation(["guests", "common"]);
  const navigate = useNavigate();
  const [form, setForm] = useState<FormState>(fromGuest(guest));
  const [duplicate, setDuplicate] = useState<GuestDuplicate | null>(null);

  useEffect(() => {
    if (open) {
      setForm(fromGuest(guest));
      setDuplicate(null);
    }
  }, [open, guest]);

  // Warn as soon as the phone or email belongs to another profile.
  useEffect(() => {
    if (!open) return;
    const phone = form.phone.replace(/\D/g, "");
    const email = form.email.trim();
    if (phone.length < 9 && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setDuplicate(null);
      return;
    }
    const timer = window.setTimeout(() => {
      StaffGuestService.lookup({
        ...(phone.length >= 9 ? { phone: form.phone } : {}),
        ...(email.includes("@") ? { email } : {}),
        ...(guest ? { excludeId: guest.id } : {}),
      })
        .then(setDuplicate)
        .catch(() => setDuplicate(null));
    }, 400);
    return () => window.clearTimeout(timer);
  }, [open, form.phone, form.email, guest]);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => setForm((prev) => ({ ...prev, [key]: value }));
  const toggleTag = (tag: GuestTag) =>
    set("tags", form.tags.includes(tag) ? form.tags.filter((item) => item !== tag) : [...form.tags, tag]);

  const canSave = form.fullName.trim() && (form.phone.trim() || form.email.trim()) && !duplicate && !submitting;

  const submit = () => {
    onSubmit({
      fullName: form.fullName.trim(),
      phone: orNull(form.phone),
      email: orNull(form.email),
      idType: form.idNumber.trim() ? form.idType : null,
      idNumber: orNull(form.idNumber),
      dob: orNull(form.dob),
      nationality: orNull(form.nationality),
      address: orNull(form.address),
      tags: form.tags,
      note: orNull(form.note),
    });
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle sx={{ fontWeight: 700, color: "#163B47" }}>{guest ? t("form.editTitle") : t("form.addTitle")}</DialogTitle>
      <DialogContent dividers>
        {duplicate && (
          <Alert
            severity="warning"
            sx={{ mb: 2 }}
            action={
              <Button color="inherit" size="small" onClick={() => { onClose(); navigate(`/manager/guests/${duplicate.id}`); }}>
                {t("form.openExisting")}
              </Button>
            }
          >
            {t("form.duplicate", { name: duplicate.fullName, count: duplicate.stays })}
          </Alert>
        )}
        <Stack gap={2}>
          <TextField label={t("form.fullName")} value={form.fullName} onChange={(e) => set("fullName", e.target.value)} required fullWidth size="small" />
          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 2 }}>
            <TextField label={t("form.phone")} value={form.phone} onChange={(e) => set("phone", e.target.value)} size="small" />
            <TextField label={t("form.email")} value={form.email} onChange={(e) => set("email", e.target.value)} size="small" type="email" />
          </Box>
          <Box>
            <Typography sx={{ fontSize: 12.5, color: "#667085", mb: 0.75 }}>{t("form.idType")}</Typography>
            <ToggleButtonGroup exclusive size="small" value={form.idType} onChange={(_, value: GuestIdType | null) => value && set("idType", value)}>
              <ToggleButton value="CCCD">{t("idType.CCCD")}</ToggleButton>
              <ToggleButton value="PASSPORT">{t("idType.PASSPORT")}</ToggleButton>
            </ToggleButtonGroup>
          </Box>
          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 2 }}>
            <TextField label={t("form.idNumber")} value={form.idNumber} onChange={(e) => set("idNumber", e.target.value)} size="small" />
            <TextField label={t("form.dob")} type="date" value={form.dob} onChange={(e) => set("dob", e.target.value)} size="small" slotProps={{ inputLabel: { shrink: true } }} />
            <TextField label={t("form.nationality")} value={form.nationality} onChange={(e) => set("nationality", e.target.value)} size="small" />
            <TextField label={t("form.address")} value={form.address} onChange={(e) => set("address", e.target.value)} size="small" />
          </Box>
          <Box>
            <Typography sx={{ fontSize: 12.5, color: "#667085", mb: 0.75 }}>{t("form.tags")}</Typography>
            <Stack direction="row" gap={1} flexWrap="wrap">
              {TAGS.map((tag) => (
                <Chip
                  key={tag}
                  label={t(`tags.${tag}`)}
                  onClick={() => toggleTag(tag)}
                  color={form.tags.includes(tag) ? (tag === "BLACKLIST" ? "error" : "primary") : "default"}
                  variant={form.tags.includes(tag) ? "filled" : "outlined"}
                />
              ))}
            </Stack>
          </Box>
          <TextField label={t("form.note")} value={form.note} onChange={(e) => set("note", e.target.value)} multiline minRows={2} size="small" placeholder={t("form.notePlaceholder")} />
          <Typography sx={{ fontSize: 12, color: "#667085" }}>{t("form.privacy")}</Typography>
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose}>{t("actions.cancel", { ns: "common" })}</Button>
        <Button variant="contained" disabled={!canSave} onClick={submit}>{t("form.save")}</Button>
      </DialogActions>
    </Dialog>
  );
};

export default GuestFormDialog;
