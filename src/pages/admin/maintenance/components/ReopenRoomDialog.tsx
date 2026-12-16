import { useEffect, useState } from "react";
import {
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Stack,
  Typography,
} from "@mui/material";
import { useTranslation } from "react-i18next";

interface Props {
  target: { ticketId: number; code: string; roomName: string | null; roomType?: string | null } | null;
  submitting: boolean;
  onClose: () => void;
  onConfirm: (ticketId: number) => void;
}

/** Checklist from the mockup before a room goes back on sale. */
export default function ReopenRoomDialog({ target, submitting, onClose, onConfirm }: Props) {
  const { t } = useTranslation(["maintenance", "common"]);
  const [tested, setTested] = useState(false);
  const [cleaned, setCleaned] = useState(false);

  useEffect(() => {
    setTested(false);
    setCleaned(false);
  }, [target]);

  if (!target) return null;
  return (
    <Dialog open onClose={submitting ? undefined : onClose} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: "12px" } }}>
      <DialogTitle sx={{ fontWeight: 700 }}>{t("reopen.title", { room: target.roomName })}</DialogTitle>
      <DialogContent dividers>
        <Stack spacing={1.5}>
          <Typography sx={{ fontSize: 13.5, color: "#475467" }}>
            {t("reopen.subtitle", { room: target.roomName, type: target.roomType ?? "", code: target.code })}
          </Typography>
          <Typography sx={{ fontSize: 13, fontWeight: 600 }}>{t("reopen.checks")}</Typography>
          <FormControlLabel control={<Checkbox checked={tested} onChange={(e) => setTested(e.target.checked)} />} label={t("reopen.tested")} />
          <FormControlLabel control={<Checkbox checked={cleaned} onChange={(e) => setCleaned(e.target.checked)} />} label={t("reopen.cleaned")} />
          <Typography sx={{ fontSize: 12.5, color: "#667085" }}>{t("reopen.effect", { room: target.roomName, code: target.code })}</Typography>
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 1.5 }}>
        <Button onClick={onClose} disabled={submitting}>{t("actions.cancel", { ns: "common" })}</Button>
        <Button variant="contained" color="success" disabled={!tested || !cleaned || submitting} onClick={() => onConfirm(target.ticketId)}>
          {t("reopen.submit")}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
