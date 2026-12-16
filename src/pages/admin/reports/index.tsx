import { useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  MenuItem,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import { FileDownloadOutlined, LightbulbOutlined } from "@mui/icons-material";
import { useQuery } from "@tanstack/react-query";
import dayjs from "dayjs";
import { useTranslation } from "react-i18next";
import { Bar, BarChart, CartesianGrid, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { GlobalSnackbar } from "@components/index";
import useSnackbar from "@hooks/useSnackbar";
import StaffReportService from "@services/staff/report.service";
import type { ReportKpi } from "@constant/response/ReportResponse";
import { billions, percent, shortVnd, signed, vnd } from "./format";

const getErrorMessage = (error: unknown, fallback: string) => {
  const candidate = error as { message?: string; response?: { data?: { message?: string } } } | null;
  return candidate?.response?.data?.message || candidate?.message || fallback;
};

const monthOptions = (count = 18) => Array.from({ length: count }, (_, i) => dayjs().startOf("month").subtract(i, "month").format("YYYY-MM"));
const SOURCE_COLOR = { WEBSITE: "#2E90FA", FRONT_DESK: "#163B47" } as const;

const ReportsPage = () => {
  const { t } = useTranslation(["reports", "common"]);
  const { alert, showSuccess, showError, closeSnackbar } = useSnackbar();
  const options = useMemo(() => monthOptions(), []);
  const [month, setMonth] = useState(() => (dayjs().date() === 1 ? options[1] : options[0]));
  const [compare, setCompare] = useState(() => dayjs(`${month}-01`).subtract(1, "month").format("YYYY-MM"));
  const [exporting, setExporting] = useState(false);

  const report = useQuery({ queryKey: ["reports", month, compare], queryFn: () => StaffReportService.monthly(month, compare) });
  const data = report.data;
  const label = (key: string) => t("monthLabel", { month: Number(key.slice(5)), year: key.slice(0, 4) });

  const changeMonth = (next: string) => {
    setMonth(next);
    setCompare(dayjs(`${next}-01`).subtract(1, "month").format("YYYY-MM"));
  };

  const download = async () => {
    setExporting(true);
    try {
      const blob = await StaffReportService.exportMonthly(month, compare);
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `bao-cao-thang-${month.slice(5)}-${month.slice(0, 4)}.xlsx`;
      link.click();
      URL.revokeObjectURL(url);
      showSuccess(t("exported", { file: link.download }));
    } catch (error) {
      showError(getErrorMessage(error, t("failed")));
    } finally {
      setExporting(false);
    }
  };

  const kpiCard = (title: string, kpi: ReportKpi, value: string, points = false) => {
    const up = (kpi.delta ?? 0) >= 0;
    return (
      <Paper variant="outlined" sx={{ borderRadius: "14px", p: 2 }}>
        <Typography sx={{ fontSize: 13, color: "#667085" }}>{title}</Typography>
        <Typography sx={{ fontSize: 26, fontWeight: 700, color: "#163B47", mt: 0.25 }}>{value}</Typography>
        <Typography sx={{ fontSize: 12.5, color: "#667085" }}>
          {kpi.delta === null ? t("noCompare") : (
            <>
              <Box component="span" sx={{ color: up ? "#246548" : "#B42318", fontWeight: 600 }}>{signed(kpi.delta)}{points ? ` ${t("points")}` : "%"}</Box>
              {" "}{t("versus", { month: Number((data?.compare ?? compare).slice(5)) })}
            </>
          )}
        </Typography>
      </Paper>
    );
  };

  const chartData = (data?.yearly ?? []).map((row) => ({ ...row, revenueB: row.revenue === null ? null : row.revenue / 1e9, occLabel: row.occupancy === null ? "" : `${Math.round(row.occupancy)}%` }));

  return (
    <Box sx={{ p: { xs: 2, md: 3 } }}>
      <Stack direction={{ xs: "column", md: "row" }} justifyContent="space-between" alignItems={{ md: "center" }} gap={2} sx={{ mb: 2.5 }}>
        <Box>
          <Typography sx={{ fontSize: 24, fontWeight: 700, color: "#163B47" }}>{t("title")}</Typography>
          {data && (
            <Typography sx={{ color: "#667085", fontSize: 13.5 }}>
              {t("subtitle", { month: label(data.month), rooms: data.rooms, available: data.availableNights.toLocaleString("vi-VN"), sold: data.soldNights.toLocaleString("vi-VN") })}
              {data.partial && data.countedThrough ? ` ${t("partial", { date: dayjs(data.countedThrough).format("DD/MM") })}` : ""}
            </Typography>
          )}
        </Box>
        <Stack direction="row" gap={1} flexWrap="wrap">
          <TextField select size="small" value={month} onChange={(e) => changeMonth(e.target.value)} sx={{ minWidth: 160 }}>
            {options.map((key) => <MenuItem key={key} value={key}>{label(key)}</MenuItem>)}
          </TextField>
          <TextField select size="small" value={compare} onChange={(e) => setCompare(e.target.value)} sx={{ minWidth: 170 }}>
            {options.filter((key) => key !== month).map((key) => <MenuItem key={key} value={key}>{t("compareWith", { month: label(key) })}</MenuItem>)}
          </TextField>
          <Button variant="outlined" startIcon={<FileDownloadOutlined />} disabled={exporting || !data} onClick={download}>{t("export")}</Button>
        </Stack>
      </Stack>

      {report.isLoading && <Box sx={{ p: 8, textAlign: "center" }}><CircularProgress size={28} /></Box>}
      {report.isError && <Alert severity="error">{getErrorMessage(report.error, t("failed"))}</Alert>}

      {data && (
        <Stack gap={2.5}>
          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr 1fr", lg: "repeat(4, 1fr)" }, gap: 2 }}>
            {kpiCard(t("kpis.occupancy"), data.kpis.occupancy, percent(data.kpis.occupancy.value), true)}
            {kpiCard(t("kpis.adr"), data.kpis.adr, vnd(data.kpis.adr.value))}
            {kpiCard(t("kpis.revpar"), data.kpis.revpar, vnd(data.kpis.revpar.value))}
            {kpiCard(t("kpis.revenue"), data.kpis.roomRevenue, shortVnd(data.kpis.roomRevenue.value))}
          </Box>

          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", lg: "minmax(0, 1fr) 320px" }, gap: 2.5 }}>
            <Paper variant="outlined" sx={{ borderRadius: "14px", p: 2 }}>
              <Typography sx={{ fontWeight: 700, color: "#163B47" }}>{t("chart.title", { year: data.month.slice(0, 4) })}</Typography>
              <Typography sx={{ fontSize: 12.5, color: "#667085", mb: 1 }}>
                {t("chart.subtitle")}
                {data.partial && data.countedThrough ? ` · ${t("chart.partial", { month: Number(data.month.slice(5)), date: dayjs(data.countedThrough).format("DD/MM") })}` : ""}
              </Typography>
              <Box sx={{ height: 290 }} role="img" aria-label={t("chart.title", { year: data.month.slice(0, 4) })}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 22, right: 8, bottom: 22, left: -18 }} barCategoryGap="28%">
                    <CartesianGrid vertical={false} stroke="#EAECF0" strokeDasharray="3 3" />
                    <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fill: "#667085", fontSize: 12 }} />
                    <XAxis dataKey="occLabel" xAxisId="occ" orientation="bottom" tickLine={false} axisLine={false} tick={{ fill: "#9A6518", fontSize: 11 }} />
                    <YAxis tickLine={false} axisLine={false} tick={{ fill: "#98A2B3", fontSize: 11 }} tickFormatter={(v: number) => v.toLocaleString("vi-VN", { maximumFractionDigits: 1 })} />
                    <Tooltip
                      cursor={{ fill: "rgba(46, 144, 250, 0.05)" }}
                      formatter={(value) => [`${billions(Number(value) * 1e9)} ${t("chart.billion")}`, t("chart.revenue")]}
                      contentStyle={{ border: "1px solid #E4E7EC", borderRadius: 8, fontSize: 13 }}
                    />
                    <Bar dataKey="revenueB" fill="#2E90FA" radius={[5, 5, 0, 0]} maxBarSize={40}>
                      <LabelList dataKey="revenueB" position="top" formatter={(v: unknown) => (v === null || v === undefined ? "" : Number(v).toLocaleString("vi-VN", { minimumFractionDigits: 2, maximumFractionDigits: 2 }))} style={{ fill: "#475467", fontSize: 11 }} />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </Box>
            </Paper>

            <Stack gap={2}>
              <Paper variant="outlined" sx={{ borderRadius: "14px", p: 2 }}>
                <Typography sx={{ fontWeight: 700, color: "#163B47", mb: 1.25 }}>{t("sources.title")}</Typography>
                {data.sources.length === 0 && <Typography sx={{ fontSize: 13, color: "#667085" }}>{t("sources.empty")}</Typography>}
                {data.sources.map((source) => (
                  <Box key={source.key} sx={{ mb: 1.25 }}>
                    <Stack direction="row" justifyContent="space-between"><Typography sx={{ fontSize: 13.5 }}>{t(`sources.${source.key}`)}</Typography><Typography sx={{ fontSize: 13.5, fontWeight: 600 }}>{percent(source.percent, 0)}</Typography></Stack>
                    <Box sx={{ mt: 0.5, height: 6, borderRadius: 3, bgcolor: "#F2F4F7", overflow: "hidden" }}><Box sx={{ width: `${source.percent}%`, height: "100%", bgcolor: SOURCE_COLOR[source.key] }} /></Box>
                  </Box>
                ))}
              </Paper>
              <Paper variant="outlined" sx={{ borderRadius: "14px", p: 2 }}>
                {[
                  [t("stats.cancelRate"), percent(data.cancelRate)],
                  [t("stats.averageStay"), t("stats.nights", { value: data.averageStay.toLocaleString("vi-VN") })],
                  [t("stats.leadTime"), t("stats.days", { value: data.averageLeadDays })],
                ].map(([name, value]) => (
                  <Stack key={name} direction="row" justifyContent="space-between" sx={{ py: 0.75 }}>
                    <Typography sx={{ fontSize: 13.5, color: "#475467" }}>{name}</Typography>
                    <Typography sx={{ fontSize: 13.5, fontWeight: 700, color: "#1F2937" }}>{value}</Typography>
                  </Stack>
                ))}
              </Paper>
            </Stack>
          </Box>

          <Paper variant="outlined" sx={{ borderRadius: "14px", overflow: "hidden" }}>
            <Typography sx={{ px: 2, py: 1.5, fontWeight: 700, color: "#163B47", borderBottom: "1px solid #E4E7EC" }}>{t("table.title", { month: Number(data.month.slice(5)) })}</Typography>
            <TableContainer>
              <Table size="small" sx={{ "& td, & th": { borderColor: "#F2F4F7", py: 1.1 } }}>
                <TableHead>
                  <TableRow sx={{ "& th": { color: "#667085", fontSize: 12.5, fontWeight: 600 } }}>
                    <TableCell>{t("table.type")}</TableCell>
                    <TableCell align="right">{t("table.rooms")}</TableCell>
                    <TableCell align="right">{t("table.sold")}</TableCell>
                    <TableCell align="right">{t("table.occupancy")}</TableCell>
                    <TableCell align="right">ADR</TableCell>
                    <TableCell align="right">{t("table.revenue")}</TableCell>
                    <TableCell align="right">{t("table.share")}</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {data.byRoomType.map((row) => (
                    <TableRow key={row.id} hover sx={{ "& td": { fontSize: 13.5 } }}>
                      <TableCell sx={{ fontWeight: 600 }}>{row.name}</TableCell>
                      <TableCell align="right">{row.rooms}</TableCell>
                      <TableCell align="right">{row.soldNights.toLocaleString("vi-VN")}</TableCell>
                      <TableCell align="right" sx={{ color: data.lowestOccupancy?.id === row.id ? "#B42318" : undefined }}>{percent(row.occupancy)}</TableCell>
                      <TableCell align="right">{vnd(row.adr)}</TableCell>
                      <TableCell align="right">{shortVnd(row.revenue)}</TableCell>
                      <TableCell align="right">{percent(row.share)}</TableCell>
                    </TableRow>
                  ))}
                  <TableRow sx={{ "& td": { fontSize: 13.5, fontWeight: 700, bgcolor: "#F8FAFC" } }}>
                    <TableCell>{t("table.total")}</TableCell>
                    <TableCell align="right">{data.total.rooms}</TableCell>
                    <TableCell align="right">{data.total.soldNights.toLocaleString("vi-VN")}</TableCell>
                    <TableCell align="right">{percent(data.total.occupancy)}</TableCell>
                    <TableCell align="right">{vnd(data.total.adr)}</TableCell>
                    <TableCell align="right">{shortVnd(data.total.revenue)}</TableCell>
                    <TableCell align="right">100%</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>

          <Stack direction="row" gap={1} alignItems="flex-start" sx={{ color: "#667085" }}>
            <LightbulbOutlined sx={{ fontSize: 18, mt: 0.1, color: "#9A6518" }} />
            <Typography sx={{ fontSize: 12.5 }}>
              {data.lowestOccupancy ? `${t("hint", { name: data.lowestOccupancy.name, occupancy: percent(data.lowestOccupancy.occupancy, 0) })} ` : ""}
              {t("definitions")}
            </Typography>
          </Stack>
        </Stack>
      )}
      <GlobalSnackbar alert={alert} closeSnackbar={closeSnackbar} />
    </Box>
  );
};

export default ReportsPage;
