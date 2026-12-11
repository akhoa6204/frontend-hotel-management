import { Box, Rating, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import { glaze } from "../../../../../clientTheme";

interface Props {
  overall: number;
  canEdit?: boolean;
  error?: string;
  onChange?: (value: number) => void;
}

const ReviewOverallSection = ({ overall, canEdit = false, error, onChange }: Props) => {
  const { t } = useTranslation("client");
  return (
  <Box component="section" aria-labelledby="overall-rating-title" sx={{ mt: 2.5, p: { xs: 3, md: 4 }, border: `1px solid ${glaze.cobalt}`, borderRadius: "22px", bgcolor: glaze.card, textAlign: "center" }}>
    <Typography
      id="overall-rating-title"
      component="h2"
      variant="h4"
    >
      {t(canEdit ? "reviews.overall.createTitle" : "reviews.overall.viewTitle")}
    </Typography>
    <Typography color="text.secondary" sx={{ mt: 0.75, lineHeight: 1.65 }}>
      {t(canEdit ? "reviews.overall.createDescription" : "reviews.overall.viewDescription")}
    </Typography>

    <Box sx={{ mt: 2.5, display: "flex", flexDirection: "column", alignItems: "center", gap: 0.75 }}>
      <Rating
        value={overall}
        readOnly={!canEdit}
        aria-label={t("reviews.rating.aria", { value: overall })}
        onChange={(_, value) => {
          if (canEdit && value !== null) onChange?.(value);
        }}
        sx={{ color: glaze.cobalt, fontSize: { xs: 44, sm: 46 }, "& .MuiRating-iconEmpty": { color: glaze.line } }}
      />
      <Typography aria-live="polite" sx={{ color: "text.primary", fontWeight: 700 }}>
        {overall}/5
      </Typography>
    </Box>
    {error && <Typography role="alert" color="error" variant="body2" sx={{ mt: 1 }}>{error}</Typography>}
  </Box>
  );
};

export default ReviewOverallSection;
