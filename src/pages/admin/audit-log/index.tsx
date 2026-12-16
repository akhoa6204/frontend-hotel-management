import { Fragment, useState } from "react";
import {
  Alert,
  Avatar,
  Box,
  Chip,
  CircularProgress,
  Collapse,
  IconButton,
  InputAdornment,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { ExpandLess, ExpandMore, Search } from "@mui/icons-material";
import { useQuery } from "@tanstack/react-query";
import dayjs from "dayjs";
import { useTranslation } from "react-i18next";
import { Pager } from "@components/index";
import StaffAuditService, { type AuditListParams } from "@services/staff/audit.service";
import type { AuditCategory, AuditLog } from "@constant/response/AuditResponse";

const CATEGORIES: AuditCategory[] = ["BOOKING", "PAYMENT", "PRICING", "ROOM", "GUEST", "STAFF", "SYSTEM"];
const CATEGORY_STYLE: Record<AuditCategory, { bg: string; fg: string }> = {
  BOOKING: { bg: "#EAF4FF", fg: "#1D6FC2" },
  PAYMENT: { bg: "#EAF6F0", fg: "#246548" },
  PRICING: { bg: "#FFF5E5", fg: "#9A6518" },
  ROOM: { bg: "#F4F0FF", fg: "#5B3DB5" },
  GUEST: { bg: "#FDF0F7", fg: "#A23B72" },
  STAFF: { bg: "#EEF4F6", fg: "#163B47" },
  SYSTEM: { bg: "#F2F4F7", fg: "#475467" },
};
/** Actions that undo money or stays get a red mark, like in the mockup's "huỷ, hoàn tiền". */
const SENSITIVE = new Set(["BOOKING_CANCELLED", "BOOKING_NO_SHOW", "REFUND_CREATED", "INVOICE_ITEM_REMOVED", "PRICING_RULE_DELETED", "PROMOTION_DELETED", "ROOM_DELETED", "ROOM_TYPE_DELETED", "EMPLOYEE_PASSWORD_RESET"]);

const getErrorMessage = (error: unknown, fallback: string) => {
  const candidate = error as { message?: string; response?: { data?: { message?: string } } } | null;
  return candidate?.response?.data?.message || candidate?.message || fallback;
};

const recordLabel = (log: AuditLog) => {
  const result = log.details?.result;
  const named = result?.code ?? result?.bookingCode ?? result?.invoiceCode ?? result?.number ?? result?.name ?? result?.fullName ?? result?.roomNumber;
  if (named !== undefined) return String(named);
  return log.entityId ? `#${log.entityId}` : null;
};

const showValue = (value: unknown): string => {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
};

const AuditLogPage = () => {
  const { t } = useTranslation(["audit", "common"]);
  const [category, setCategory] = useState<AuditCategory | "">("");
  const [actorId, setActorId] = useState<number | "">("");
  const [from, setFrom] = useState(() => dayjs().subtract(6, "day").format("YYYY-MM-DD"));
  const [to, setTo] = useState(() => dayjs().format("YYYY-MM-DD"));
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState<number | null>(null);

  const params: AuditListParams = { page, limit: 30, category: category || undefined, actorId: actorId || undefined, from: from || undefined, to: to || undefined, q: q.trim() || undefined };
  const list = useQuery({ queryKey: ["audit-logs", params], queryFn: () => StaffAuditService.list(params) });
  const filters = useQuery({ queryKey: ["audit-logs", "filters"], queryFn: StaffAuditService.filters });

  const logs = list.data?.data ?? [];
  const pagination = list.data?.pagination;
  const resetPage = <T,>(setter: (v: T) => void) => (value: T) => { setter(value); setPage(1); };
  const totalCount = Object.values(filters.data?.categories ?? {}).reduce((sum, n) => sum + (n ?? 0), 0);

  let lastDay = "";

  return (
    <Box sx={{ p: { xs: 2, md: 3 } }}>
      <Box sx={{ mb: 2.5 }}>
        <Typography sx={{ fontSize: 24, fontWeight: 700, color: "#163B47" }}>{t("title")}</Typography>
        <Typography sx={{ color: "#667085", fontSize: 13.5 }}>{t("subtitle")}</Typography>
      </Box>

      <Stack direction="row" gap={1} flexWrap="wrap" sx={{ mb: 2 }}>
        <Chip label={`${t("all")} ${totalCount || ""}`.trim()} onClick={() => resetPage(setCategory)("")} color={category === "" ? "primary" : "default"} variant={category === "" ? "filled" : "outlined"} />
        {CATEGORIES.map((key) => (
          <Chip key={key} label={`${t(`categories.${key}`)} ${filters.data?.categories[key] ?? ""}`.trim()} onClick={() => resetPage(setCategory)(key)} color={category === key ? "primary" : "default"} variant={category === key ? "filled" : "outlined"} />
        ))}
      </Stack>

      <Paper variant="outlined" sx={{ borderRadius: "14px", overflow: "hidden" }}>
        <Stack direction={{ xs: "column", md: "row" }} gap={1.5} sx={{ p: 2, borderBottom: "1px solid #E4E7EC" }}>
          <TextField
            size="small" placeholder={t("search")} value={q} onChange={(e) => resetPage(setQ)(e.target.value)} sx={{ flex: 1 }}
            slotProps={{ input: { startAdornment: <InputAdornment position="start"><Search sx={{ fontSize: 19 }} /></InputAdornment> } }}
          />
          <TextField select size="small" label={t("actor")} value={actorId} onChange={(e) => resetPage(setActorId)(e.target.value === "" ? "" : Number(e.target.value))} sx={{ minWidth: 200 }}>
            <MenuItem value="">{t("everyone")}</MenuItem>
            {filters.data?.actors.map((actor) => <MenuItem key={actor.id} value={actor.id}>{actor.fullName ?? `#${actor.id}`} ({actor.count})</MenuItem>)}
          </TextField>
          <TextField type="date" size="small" label={t("from")} value={from} onChange={(e) => resetPage(setFrom)(e.target.value)} slotProps={{ inputLabel: { shrink: true } }} />
          <TextField type="date" size="small" label={t("to")} value={to} onChange={(e) => resetPage(setTo)(e.target.value)} slotProps={{ inputLabel: { shrink: true } }} />
        </Stack>

        {list.isLoading && <Box sx={{ p: 6, textAlign: "center" }}><CircularProgress size={28} /></Box>}
        {list.isError && <Alert severity="error" sx={{ m: 2 }}>{getErrorMessage(list.error, t("failed"))}</Alert>}
        {!list.isLoading && !list.isError && logs.length === 0 && <Typography sx={{ p: 5, textAlign: "center", color: "#667085" }}>{t("empty")}</Typography>}

        {logs.map((log) => {
          const day = dayjs(log.at).format("YYYY-MM-DD");
          const header = day !== lastDay;
          lastDay = day;
          const style = CATEGORY_STYLE[log.category] ?? CATEGORY_STYLE.SYSTEM;
          const label = recordLabel(log);
          const request = log.details?.request ?? null;
          const expanded = open === log.id;
          return (
            <Fragment key={log.id}>
              {header && (
                <Box sx={{ px: 2, py: 0.9, bgcolor: "#F8FAFC", borderBottom: "1px solid #F2F4F7", fontSize: 12.5, fontWeight: 600, color: "#475467" }}>
                  {dayjs(log.at).isSame(dayjs(), "day") ? t("today") : dayjs(log.at).format("dddd, DD/MM/YYYY").replace(/^./, (c) => c.toUpperCase())}
                </Box>
              )}
              <Box sx={{ borderBottom: "1px solid #F2F4F7" }}>
                <Stack direction="row" alignItems="center" gap={1.75} sx={{ px: 2, py: 1.25, cursor: request ? "pointer" : "default" }} onClick={() => request && setOpen(expanded ? null : log.id)}>
                  <Typography sx={{ width: 44, flexShrink: 0, fontSize: 13, color: "#667085", fontVariantNumeric: "tabular-nums" }}>{dayjs(log.at).format("HH:mm")}</Typography>
                  <Avatar sx={{ width: 32, height: 32, fontSize: 13.5, bgcolor: "#EEF4F6", color: "#163B47" }}>{log.actor?.fullName?.trim().charAt(0).toUpperCase() ?? "?"}</Avatar>
                  <Box sx={{ minWidth: 0, flex: 1 }}>
                    <Typography sx={{ fontSize: 14, color: "#1F2937" }}>
                      <b>{log.actor?.fullName ?? t("system")}</b>{" "}
                      <Box component="span" sx={{ color: SENSITIVE.has(log.action) ? "#B42318" : "#344054", fontWeight: SENSITIVE.has(log.action) ? 600 : 400 }}>
                        {t(`actions.${log.action}`, { defaultValue: log.action })}
                      </Box>
                      {label && <> · <Box component="span" sx={{ fontWeight: 600 }}>{t(`entities.${log.entityType}`, { defaultValue: "" })} {label}</Box></>}
                    </Typography>
                    <Typography sx={{ fontSize: 12, color: "#667085" }}>
                      {log.actor?.roleName ? t(`roles.${log.actor.roleName}`, { ns: "common", defaultValue: log.actor.roleName }) : ""}
                      {log.ip ? ` · IP ${log.ip}` : ""}
                    </Typography>
                  </Box>
                  <Chip size="small" label={t(`categories.${log.category}`)} sx={{ bgcolor: style.bg, color: style.fg, fontWeight: 600, fontSize: 11.5 }} />
                  {request ? <IconButton size="small">{expanded ? <ExpandLess /> : <ExpandMore />}</IconButton> : <Box sx={{ width: 34 }} />}
                </Stack>
                {request && (
                  <Collapse in={expanded} unmountOnExit>
                    <Box sx={{ mx: 2, mb: 1.5, ml: { md: 9.5 }, p: 1.5, borderRadius: "10px", bgcolor: "#F8FAFC", border: "1px solid #E4E7EC" }}>
                      <Typography sx={{ fontSize: 12, fontWeight: 600, color: "#475467", mb: 0.75 }}>{t("changes")}</Typography>
                      <Box component="dl" sx={{ m: 0, display: "grid", gridTemplateColumns: "minmax(120px, max-content) 1fr", columnGap: 2, rowGap: 0.5 }}>
                        {Object.entries(request).map(([field, value]) => (
                          <Fragment key={field}>
                            <Box component="dt" sx={{ fontSize: 12.5, color: "#667085" }}>{t(`fields.${field}`, { defaultValue: field })}</Box>
                            <Box component="dd" sx={{ m: 0, fontSize: 12.5, color: "#1F2937", wordBreak: "break-word", fontFamily: typeof value === "object" && value !== null ? "monospace" : undefined }}>{showValue(value)}</Box>
                          </Fragment>
                        ))}
                      </Box>
                    </Box>
                  </Collapse>
                )}
              </Box>
            </Fragment>
          );
        })}

        {pagination && pagination.totalPages > 1 && (
          <Box sx={{ p: 1.5 }}><Pager page={pagination.page} totalPages={pagination.totalPages} onChange={setPage} /></Box>
        )}
      </Paper>
      <Typography sx={{ mt: 1.5, fontSize: 12.5, color: "#667085" }}>{t("footnote")}</Typography>
    </Box>
  );
};

export default AuditLogPage;
