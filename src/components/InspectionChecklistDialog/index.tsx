import { useEffect, useMemo, useRef, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Checkbox,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  IconButton,
  MenuItem,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import { AddPhotoAlternateOutlined, Close, DeleteOutline } from "@mui/icons-material";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import {
  InspectionService,
  type InspectionCategory,
  type InspectionChecklist,
  type InspectionItem,
  type InspectionItemInput,
  type InspectionItemStatus,
} from "@services/staff/housekeeping.service";
import { StaffExtraServiceService } from "@services/staff/extraService.service";
import useAuth from "@hooks/useAuth";
import { apiErrorMessage } from "@utils/apiError";
import { fmtVND } from "@utils/format";

const CATEGORIES: InspectionCategory[] = ["MINIBAR", "EQUIPMENT", "LINEN", "BATHROOM", "LOST_FOUND"];
const STATUSES: Record<InspectionCategory, InspectionItemStatus[]> = {
  MINIBAR: ["OK", "USED", "MISSING"],
  EQUIPMENT: ["OK", "DAMAGED", "MISSING"],
  LINEN: ["OK", "DAMAGED", "MISSING"],
  BATHROOM: ["OK", "DAMAGED", "MISSING"],
  LOST_FOUND: ["OK", "FOUND"],
};
const CHARGEABLE: InspectionItemStatus[] = ["USED", "MISSING", "DAMAGED"];
const MAX_PHOTOS = 3;
const MAX_SIZE = 5 * 1024 * 1024;

type Row = InspectionItem & { key: string };

const toRows = (data: InspectionChecklist): Row[] =>
  data.items.map((item, index) => ({ ...item, key: item.id ? `id-${item.id}` : `new-${index}` }));

const toInput = (row: Row): InspectionItemInput => ({
  id: row.id,
  category: row.category,
  label: row.label.trim(),
  status: row.status,
  quantity: row.quantity,
  note: row.note?.trim() || null,
  serviceId: row.service?.id ?? null,
});

type Props = {
  open: boolean;
  taskId: number | null;
  /** Front desk can post charges to the invoice; housekeeping only fills the checklist. */
  canCharge?: boolean;
  onClose: () => void;
  onNotify?: (kind: "success" | "error", message: string) => void;
};

/** Check-out inspection checklist: minibar, equipment, linen, bathroom and lost items, with damage photos. */
export default function InspectionChecklistDialog({ open, taskId, canCharge = false, onClose, onNotify }: Props) {
  const { t } = useTranslation("housekeeping");
  const qc = useQueryClient();
  const { hasAnyRole } = useAuth();
  const [rows, setRows] = useState<Row[]>([]);
  const [dirty, setDirty] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const [photoTarget, setPhotoTarget] = useState<number | null>(null);

  const query = useQuery({
    queryKey: ["inspection", taskId],
    queryFn: () => InspectionService.get(taskId as number),
    enabled: open && taskId != null,
  });
  const compensation = useQuery({
    queryKey: ["services", "COMPENSATION"],
    queryFn: () => StaffExtraServiceService.getAll({ type: "COMPENSATION", page: 1, limit: 100 }),
    enabled: open,
  });
  const priceList = useMemo(() => compensation.data?.data ?? [], [compensation.data]);

  useEffect(() => {
    if (query.data) {
      setRows(toRows(query.data));
      setDirty(false);
    }
  }, [query.data]);

  const apply = (data: InspectionChecklist, message?: string) => {
    qc.setQueryData(["inspection", taskId], data);
    if (data.bookingId) {
      qc.invalidateQueries({ queryKey: ["invoice-detail"] });
      qc.invalidateQueries({ queryKey: ["booking-detail"] });
    }
    if (message) onNotify?.("success", message);
  };
  const onError = (fallback: string) => (error: unknown) => onNotify?.("error", apiErrorMessage(error, fallback));

  const save = useMutation({
    mutationFn: () => InspectionService.save(taskId as number, rows.map(toInput)),
    onSuccess: (data) => apply(data, t("inspection.saved")),
    onError: onError(t("inspection.saveFailed")),
  });
  const charge = useMutation({
    mutationFn: () => InspectionService.charge(taskId as number),
    onSuccess: (data) => apply(data, t("inspection.charged")),
    onError: onError(t("inspection.chargeFailed")),
  });
  const waive = useMutation({
    mutationFn: ({ itemId, waived }: { itemId: number; waived: boolean }) => InspectionService.waive(taskId as number, itemId, waived),
    onSuccess: (data) => apply(data),
    onError: onError(t("inspection.waiveFailed")),
  });
  const addPhotos = useMutation({
    mutationFn: ({ itemId, files }: { itemId: number; files: File[] }) => InspectionService.addPhotos(taskId as number, itemId, files),
    onSuccess: (data) => apply(data),
    onError: onError(t("inspection.photoFailed")),
  });
  const removePhoto = useMutation({
    mutationFn: ({ itemId, photoId }: { itemId: number; photoId: number }) => InspectionService.removePhoto(taskId as number, itemId, photoId),
    onSuccess: (data) => apply(data),
    onError: onError(t("inspection.photoFailed")),
  });

  const update = (key: string, patch: Partial<Row>) => {
    setRows((current) => current.map((row) => {
      if (row.key !== key) return row;
      const next = { ...row, ...patch };
      if (patch.status === "OK") next.quantity = 0;
      if (patch.status && CHARGEABLE.includes(patch.status) && next.quantity === 0) next.quantity = 1;
      const price = next.service?.price ?? 0;
      next.amount = CHARGEABLE.includes(next.status) ? price * next.quantity : 0;
      return next;
    }));
    setDirty(true);
  };
  const addRow = (category: InspectionCategory) => {
    setRows((current) => [...current, {
      key: `new-${Date.now()}`, id: null, category, label: "", status: "OK", quantity: 0, note: null,
      service: null, amount: 0, waived: false, charged: false, photos: [],
    }]);
    setDirty(true);
  };
  const removeRow = (key: string) => {
    setRows((current) => current.filter((row) => row.key !== key));
    setDirty(true);
  };

  const pickPhotos = (files: FileList | null) => {
    if (!files || photoTarget == null) return;
    const list = Array.from(files);
    if (list.some((file) => file.size > MAX_SIZE)) {
      onNotify?.("error", t("inspection.photoTooLarge"));
      return;
    }
    addPhotos.mutate({ itemId: photoTarget, files: list.slice(0, MAX_PHOTOS) });
  };

  const data = query.data;
  const canWaive = !data?.waiverRequiresApproval || hasAnyRole(["ADMIN", "MANAGER"]);
  const total = rows.filter((row) => !row.waived).reduce((sum, row) => sum + row.amount, 0);
  const busy = save.isPending || charge.isPending;

  return (
    <Dialog open={open} onClose={busy ? undefined : onClose} maxWidth="md" fullWidth PaperProps={{ sx: { borderRadius: "12px" } }}>
      <DialogTitle sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontWeight: 700 }}>
        {t("inspection.title")}
        <IconButton aria-label="close" onClick={onClose} size="small"><Close /></IconButton>
      </DialogTitle>
      <DialogContent dividers className="admin-scrollbar">
        {query.isLoading && <Box sx={{ p: 6, textAlign: "center" }}><CircularProgress size={26} /></Box>}
        {query.isError && <Alert severity="error">{apiErrorMessage(query.error, t("inspection.loadFailed"))}</Alert>}
        {data && !data.saved && <Alert severity="info" sx={{ mb: 2 }}>{t("inspection.template")}</Alert>}
        {data && CATEGORIES.map((category) => {
          const list = rows.filter((row) => row.category === category);
          return (
            <Box key={category} sx={{ mb: 2.5 }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                <Typography fontWeight={650}>{t(`inspection.categories.${category}`)}</Typography>
                <Button size="small" onClick={() => addRow(category)}>{t("inspection.addLine")}</Button>
              </Stack>
              {list.length === 0 && <Typography variant="body2" color="text.secondary">{t("inspection.empty")}</Typography>}
              <Stack gap={1}>
                {list.map((row) => {
                  const locked = row.charged;
                  return (
                    <Box key={row.key} sx={{ border: "1px solid #E4E7EC", borderRadius: "8px", p: 1.25, bgcolor: row.status === "OK" ? "#fff" : "#FFFBF5" }}>
                      <Stack direction={{ xs: "column", sm: "row" }} gap={1} alignItems={{ sm: "center" }}>
                        <TextField
                          size="small"
                          label={t("inspection.item")}
                          value={row.label}
                          disabled={locked || category === "MINIBAR" && row.service != null}
                          onChange={(event) => update(row.key, { label: event.target.value })}
                          sx={{ flex: 2, minWidth: 160 }}
                        />
                        <TextField
                          select
                          size="small"
                          label={t("inspection.status")}
                          value={row.status}
                          disabled={locked}
                          onChange={(event) => update(row.key, { status: event.target.value as InspectionItemStatus })}
                          sx={{ width: 150 }}
                        >
                          {STATUSES[category].map((status) => <MenuItem key={status} value={status}>{t(`inspection.statuses.${status}`)}</MenuItem>)}
                        </TextField>
                        {CHARGEABLE.includes(row.status) && (
                          <TextField
                            size="small"
                            type="number"
                            label={t("inspection.quantity")}
                            value={row.quantity}
                            disabled={locked}
                            inputProps={{ min: 1, max: 99 }}
                            onChange={(event) => update(row.key, { quantity: Math.max(0, Math.min(99, Number(event.target.value) || 0)) })}
                            sx={{ width: 90 }}
                          />
                        )}
                        {CHARGEABLE.includes(row.status) && category !== "MINIBAR" && (
                          <TextField
                            select
                            size="small"
                            label={t("inspection.price")}
                            value={row.service?.id ?? ""}
                            disabled={locked}
                            onChange={(event) => {
                              const service = priceList.find((entry) => entry.id === Number(event.target.value));
                              update(row.key, { service: service ? { id: service.id, name: service.name, type: service.type, price: Number(service.basePrice) } : null });
                            }}
                            sx={{ minWidth: 180 }}
                          >
                            <MenuItem value="">{t("inspection.noCharge")}</MenuItem>
                            {priceList.map((service) => <MenuItem key={service.id} value={service.id}>{service.name} · {fmtVND(service.basePrice)} đ</MenuItem>)}
                          </TextField>
                        )}
                        <Box sx={{ flex: 1 }} />
                        {row.amount > 0 && (
                          <Typography sx={{ fontWeight: 650, textDecoration: row.waived ? "line-through" : "none", whiteSpace: "nowrap" }}>{fmtVND(row.amount)} đ</Typography>
                        )}
                        {locked && <Chip size="small" color="success" label={t("inspection.chargedChip")} />}
                        {!locked && row.id == null && (
                          <IconButton size="small" aria-label={t("inspection.removeLine")} onClick={() => removeRow(row.key)}><DeleteOutline fontSize="small" /></IconButton>
                        )}
                      </Stack>
                      {row.status !== "OK" && (
                        <Stack direction={{ xs: "column", sm: "row" }} gap={1} alignItems={{ sm: "center" }} sx={{ mt: 1 }}>
                          <TextField
                            size="small"
                            fullWidth
                            label={t("inspection.note")}
                            value={row.note ?? ""}
                            disabled={locked}
                            onChange={(event) => update(row.key, { note: event.target.value })}
                          />
                          {row.id != null && (
                            <Tooltip title={dirty ? t("inspection.saveFirst") : t("inspection.addPhoto")}>
                              <span>
                                <IconButton
                                  aria-label={t("inspection.addPhoto")}
                                  disabled={dirty || addPhotos.isPending || row.photos.length >= MAX_PHOTOS}
                                  onClick={() => { setPhotoTarget(row.id); fileInput.current?.click(); }}
                                >
                                  <AddPhotoAlternateOutlined />
                                </IconButton>
                              </span>
                            </Tooltip>
                          )}
                          {row.id != null && row.amount > 0 && !locked && canCharge && (
                            <FormControlLabel
                              sx={{ whiteSpace: "nowrap", mr: 0 }}
                              control={<Checkbox size="small" checked={row.waived} disabled={!canWaive || dirty || waive.isPending} onChange={(event) => waive.mutate({ itemId: row.id as number, waived: event.target.checked })} />}
                              label={canWaive ? t("inspection.waive") : t("inspection.waiveManager")}
                            />
                          )}
                        </Stack>
                      )}
                      {row.photos.length > 0 && (
                        <Stack direction="row" gap={1} sx={{ mt: 1 }}>
                          {row.photos.map((photo) => (
                            <Box key={photo.id} sx={{ position: "relative", width: 72, height: 72, borderRadius: "6px", overflow: "hidden", border: "1px solid #E4E7EC" }}>
                              <Box component="a" href={photo.url} target="_blank" rel="noreferrer">
                                <Box component="img" src={photo.url} alt="" sx={{ width: "100%", height: "100%", objectFit: "cover" }} />
                              </Box>
                              {!locked && (
                                <IconButton
                                  size="small"
                                  aria-label={t("inspection.removePhoto")}
                                  onClick={() => removePhoto.mutate({ itemId: row.id as number, photoId: photo.id })}
                                  sx={{ position: "absolute", top: 2, right: 2, p: 0.25, bgcolor: "rgba(16,24,40,.6)", color: "#fff" }}
                                >
                                  <Close sx={{ fontSize: 14 }} />
                                </IconButton>
                              )}
                            </Box>
                          ))}
                        </Stack>
                      )}
                    </Box>
                  );
                })}
              </Stack>
            </Box>
          );
        })}
        <input ref={fileInput} type="file" hidden multiple accept="image/jpeg,image/png,image/webp" onChange={(event) => { pickPhotos(event.target.files); event.target.value = ""; }} />
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 1.5, justifyContent: "space-between", flexWrap: "wrap", gap: 1 }}>
        <Typography sx={{ fontSize: 14 }}>
          {t("inspection.total")}: <b>{fmtVND(total)} đ</b>
          {data && data.totals.pending > 0 && !dirty && <> · {t("inspection.pending", { amount: fmtVND(data.totals.pending) })}</>}
        </Typography>
        <Stack direction="row" gap={1}>
          <Button variant="outlined" disabled={busy || !data || (!dirty && data.saved)} onClick={() => save.mutate()}>
            {save.isPending ? <CircularProgress size={18} /> : t("inspection.save")}
          </Button>
          {canCharge && (
            <Button variant="contained" color="warning" disabled={busy || dirty || !data || data.totals.pending <= 0} onClick={() => charge.mutate()}>
              {charge.isPending ? <CircularProgress size={18} /> : t("inspection.charge")}
            </Button>
          )}
        </Stack>
      </DialogActions>
    </Dialog>
  );
}
