import { Box, Button, TextField, Typography } from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs, { type Dayjs } from "dayjs";
import type { ReactNode } from "react";
import type { SearchBookingFilter } from "@constant/internal/SearchBookingFilter";
import { useTranslation } from "react-i18next";
import { glaze } from "../../clientTheme";

interface Props {
  form: SearchBookingFilter;
  onChange: (field: keyof SearchBookingFilter, value: string | number) => void;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
  translationPrefix?: "home.search" | "search.searchForm";
}

const cellLine = `1px solid ${glaze.lineSoft}`;

const Field = ({ label, children, sx }: { label: string; children: ReactNode; sx?: object }) => (
  <Box component="label" sx={{ display: "flex", flexDirection: "column", gap: 0.5, px: { xs: 2, md: 2.5 }, py: 1.75, minWidth: 0, ...sx }}>
    <Typography component="span" sx={{ fontSize: 11.5, fontWeight: 600, letterSpacing: ".14em", textTransform: "uppercase", color: glaze.muted }}>
      {label}
    </Typography>
    {children}
  </Box>
);

/** Date and guest search used on the home page and the room list. 2×2 grid on tablet and phone, one row on desktop. */
const SearchBar = ({ form, onSubmit, onChange, translationPrefix = "home.search" }: Props) => {
  const { t } = useTranslation("client");
  const today = dayjs().startOf("day");
  const fromDate: Dayjs | null = form.startDate ? dayjs(form.startDate) : null;
  const toDate: Dayjs | null = form.endDate ? dayjs(form.endDate) : null;
  const minCheckoutDate = (fromDate ?? today).add(1, "day");
  const inputSx = {
    width: "100%",
    "& .MuiInputBase-root": { width: "100%", p: 0 },
    "& .MuiInputBase-input": { p: 0, fontWeight: 600, fontSize: { xs: 16, md: 17 }, color: glaze.ink },
    "& .MuiIconButton-root": { width: 40, height: 40, mr: -1, color: glaze.cobalt },
  } as const;
  const textFieldSlot = {
    variant: "standard",
    InputProps: { disableUnderline: true },
    inputProps: { "aria-label": t(`${translationPrefix}.stayDate`) },
  } as const;

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Box
        component="form"
        onSubmit={onSubmit}
        aria-label={t(`${translationPrefix}.formLabel`)}
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "repeat(2, minmax(0, 1fr))", md: "minmax(0,1fr) minmax(0,1fr) minmax(0,.7fr) auto" },
          alignItems: "stretch",
          width: "100%",
          bgcolor: glaze.white,
          border: `1px solid ${glaze.lineCool}`,
          borderRadius: "24px",
          boxShadow: "0 24px 60px rgba(26,47,122,.14)",
          p: 1,
        }}
      >
        <Field label={t(`${translationPrefix}.checkIn`)}>
          <DatePicker
            value={fromDate}
            minDate={today}
            onChange={(date) => {
              if (!date) return onChange("startDate", "");
              const normalized = date.startOf("day");
              onChange("startDate", normalized.format("YYYY-MM-DD"));
              if (toDate && toDate.isBefore(normalized.add(1, "day"), "day")) onChange("endDate", normalized.add(1, "day").format("YYYY-MM-DD"));
            }}
            format="DD/MM/YYYY"
            slotProps={{ textField: textFieldSlot }}
            sx={inputSx}
          />
        </Field>
        <Field label={t(`${translationPrefix}.checkOut`)} sx={{ borderLeft: cellLine }}>
          <DatePicker
            value={toDate}
            minDate={minCheckoutDate}
            onChange={(date) => onChange("endDate", date ? date.startOf("day").format("YYYY-MM-DD") : "")}
            format="DD/MM/YYYY"
            slotProps={{ textField: textFieldSlot }}
            sx={inputSx}
          />
        </Field>
        <Field label={t(`${translationPrefix}.guests`)} sx={{ borderLeft: { md: cellLine }, borderTop: { xs: cellLine, md: "none" } }}>
          <TextField
            type="number"
            variant="standard"
            value={form.capacity}
            onChange={(event) => onChange("capacity", Number(event.target.value))}
            slotProps={{ input: { disableUnderline: true, inputProps: { min: 1, "aria-label": t(`${translationPrefix}.guestCount`) } } }}
            sx={inputSx}
          />
        </Field>
        <Box sx={{ p: 1, borderLeft: cellLine, borderTop: { xs: cellLine, md: "none" }, display: "flex" }}>
          <Button type="submit" variant="contained" size="large" startIcon={<SearchIcon />} sx={{ width: "100%", minHeight: { xs: 56, md: 64 }, px: 3.5, whiteSpace: "nowrap" }}>
            {t(`${translationPrefix}.submit`)}
          </Button>
        </Box>
      </Box>
    </LocalizationProvider>
  );
};

export default SearchBar;
