import { Box, Grid, TextField, Typography } from "@mui/material";
import { SegmentedControl } from "@components/client-ui";
import FormSection from "../FormSection";
import type { BookingForm } from "../../useBooking";
import { useTranslation } from "react-i18next";

interface Props {
  value: BookingForm;
  onChange: <K extends keyof BookingForm>(field: K, value: BookingForm[K]) => void;
  errors: Partial<Record<keyof BookingForm, string>>;
}


const BookingInfoCard = ({ value, onChange, errors }: Props) => {
  const { t } = useTranslation("client");

  return (
  <FormSection id="guest-information-title" index={1} title={t("booking.guestInformation.title")} description={t("booking.guestInformation.description")}>
    <Grid container spacing={2}>
      <Grid size={12}>
        <TextField
          fullWidth
          required
          label={t("booking.guestInformation.fullName")}
          value={value.guestName}
          name="guestName"
          autoComplete="name"
          onChange={(event) => onChange("guestName", event.target.value)}
          error={Boolean(errors.guestName)}
          helperText={errors.guestName}
         
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 6 }}>
        <TextField
          fullWidth
          required
          label={t("booking.guestInformation.phone")}
          value={value.guestPhone}
          name="guestPhone"
          type="tel"
          autoComplete="tel"
          onChange={(event) => onChange("guestPhone", event.target.value)}
          error={Boolean(errors.guestPhone)}
          helperText={errors.guestPhone}
         
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 6 }}>
        <TextField
          fullWidth
          required
          label={t("booking.guestInformation.email")}
          value={value.guestEmail}
          name="guestEmail"
          type="email"
          autoComplete="email"
          onChange={(event) => onChange("guestEmail", event.target.value)}
          error={Boolean(errors.guestEmail)}
          helperText={errors.guestEmail}
         
        />
      </Grid>
    </Grid>

    <Box sx={{ mt: 3 }}>
      <Typography component="h3" sx={{ fontSize: 15, fontWeight: 600, mb: 1.25 }}>
        {t("booking.guestInformation.bookingForTitle")}
      </Typography>
      <SegmentedControl
        fullWidth
        ariaLabel={t("booking.guestInformation.stayingGuestLabel")}
        value={value.bookingForSomeoneElse ? "other" : "self"}
        onChange={(v) => onChange("bookingForSomeoneElse", v === "other")}
        options={[
          { value: "self", label: t("booking.guestInformation.self") },
          { value: "other", label: t("booking.guestInformation.someoneElse") },
        ]}
        sx={{ "& .MuiButtonBase-root": { whiteSpace: "normal", lineHeight: 1.3, py: 1 } }}
      />
    </Box>
  </FormSection>
  );
};

export default BookingInfoCard;
