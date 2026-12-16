import type { ReactNode } from "react";
import {
  Box,
  InputAdornment,
  Paper,
  Stack,
  Switch,
  TextField,
  Typography,
} from "@mui/material";

const labelSx = { color: "#344054", fontSize: 13.5, fontWeight: 600 } as const;
const hintSx = { color: "#667085", fontSize: 12.5, mt: 0.25 } as const;
const inputSx = { "& .MuiOutlinedInput-root": { bgcolor: "#FFFFFF", borderRadius: "8px" } } as const;

/** A titled card that groups related settings, as in the mockup. */
export const SettingsSection = ({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) => (
  <Paper variant="outlined" sx={{ p: { xs: 2, md: 2.5 }, borderRadius: "12px", borderColor: "#E4E7EC" }}>
    <Typography component="h2" sx={{ color: "#163B47", fontSize: 16, fontWeight: 700 }}>
      {title}
    </Typography>
    {description && <Typography sx={{ ...hintSx, mb: 2 }}>{description}</Typography>}
    <Stack spacing={2} sx={{ mt: description ? 0 : 2 }}>
      {children}
    </Stack>
  </Paper>
);

/** Label on the left, control on the right (stacked on small screens). */
export const SettingRow = ({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) => (
  <Stack
    direction={{ xs: "column", sm: "row" }}
    alignItems={{ xs: "stretch", sm: "center" }}
    justifyContent="space-between"
    gap={1}
  >
    <Box sx={{ minWidth: 0, flex: 1 }}>
      <Typography sx={labelSx}>{label}</Typography>
      {hint && <Typography sx={hintSx}>{hint}</Typography>}
    </Box>
    <Box sx={{ width: { xs: "100%", sm: 300 }, flexShrink: 0 }}>{children}</Box>
  </Stack>
);

export const TextSetting = ({
  value,
  onChange,
  type = "text",
  placeholder,
  inputLabel,
}: {
  value: string | null;
  onChange: (value: string) => void;
  type?: "text" | "email" | "time";
  placeholder?: string;
  inputLabel?: string;
}) => (
  <TextField
    fullWidth
    size="small"
    type={type}
    value={value ?? ""}
    placeholder={placeholder}
    onChange={(event) => onChange(event.target.value)}
    inputProps={{ "aria-label": inputLabel }}
    sx={inputSx}
  />
);

export const NumberSetting = ({
  value,
  onChange,
  suffix,
  min = 0,
  max,
  step = 1,
  inputLabel,
}: {
  value: number;
  onChange: (value: number) => void;
  suffix?: string;
  min?: number;
  max?: number;
  step?: number;
  inputLabel?: string;
}) => (
  <TextField
    fullWidth
    size="small"
    type="number"
    value={Number.isFinite(value) ? value : ""}
    onChange={(event) => onChange(event.target.value === "" ? Number.NaN : Number(event.target.value))}
    inputProps={{ min, max, step, "aria-label": inputLabel }}
    InputProps={suffix ? { endAdornment: <InputAdornment position="end">{suffix}</InputAdornment> } : undefined}
    sx={inputSx}
  />
);

export const ToggleSetting = ({
  label,
  hint,
  checked,
  onChange,
}: {
  label: string;
  hint?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) => (
  <Stack direction="row" alignItems="center" justifyContent="space-between" gap={2}>
    <Box sx={{ minWidth: 0 }}>
      <Typography sx={labelSx}>{label}</Typography>
      {hint && <Typography sx={hintSx}>{hint}</Typography>}
    </Box>
    <Switch checked={checked} onChange={(event) => onChange(event.target.checked)} slotProps={{ input: { role: "switch", "aria-label": label } }} />
  </Stack>
);
