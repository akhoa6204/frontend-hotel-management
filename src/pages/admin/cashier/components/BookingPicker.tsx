import { useEffect, useState } from "react";
import { Autocomplete, TextField } from "@mui/material";
import { useTranslation } from "react-i18next";
import StaffCashierService from "@services/staff/cashier.service";
import type { CashierBooking } from "@constant/response/CashierResponse";

interface Props {
  value: CashierBooking | null;
  onChange: (booking: CashierBooking | null) => void;
  /** Initial search, e.g. a booking code picked from the debt list. */
  initialQuery?: string;
}

/** Search a booking by code, invoice code or guest name. */
const BookingPicker = ({ value, onChange, initialQuery }: Props) => {
  const { t } = useTranslation("cashier");
  const [input, setInput] = useState(initialQuery ?? "");
  const [options, setOptions] = useState<CashierBooking[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const q = input.trim();
    if (q.length < 3 || (value && input === label(value))) return;
    setLoading(true);
    const timer = window.setTimeout(() => {
      StaffCashierService.lookup(q)
        .then((rows) => {
          setOptions(rows);
          if (initialQuery && !value && rows.length === 1 && rows[0].bookingCode === initialQuery) onChange(rows[0]);
        })
        .catch(() => setOptions([]))
        .finally(() => setLoading(false));
    }, 300);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [input]);

  return (
    <Autocomplete
      size="small"
      options={options}
      value={value}
      loading={loading}
      filterOptions={(items) => items}
      getOptionLabel={label}
      isOptionEqualToValue={(a, b) => a.bookingId === b.bookingId}
      inputValue={input}
      onInputChange={(_, next, reason) => {
        // Keep a prefilled query when MUI clears the text on mount.
        if (reason === "reset" && !next && !value) return;
        setInput(next);
      }}
      onChange={(_, next) => onChange(next)}
      noOptionsText={input.trim().length < 3 ? t("picker.typeMore") : t("picker.none")}
      renderInput={(params) => <TextField {...params} label={t("picker.label")} placeholder={t("picker.placeholder")} />}
    />
  );
};

const label = (booking: CashierBooking) =>
  [booking.bookingCode, booking.room ? `phòng ${booking.room}` : null, booking.guestName].filter(Boolean).join(" · ");

export default BookingPicker;
