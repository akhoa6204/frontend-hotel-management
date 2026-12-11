import { Box, Button, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import { glaze, serif } from "../../../../../clientTheme";

interface Props {
  stay: { start: string; end: string; nights: number; guests: number };
  editing: boolean;
  onToggle: () => void;
}

/** One-line summary of dates and guests with an "Edit" toggle; used below md instead of the always-open search form. */
const StaySummary = ({ stay, editing, onToggle }: Props) => {
  const { t } = useTranslation("client");
  return (
    <Box
      sx={{
        display: { xs: "flex", md: "none" },
        alignItems: "center",
        justifyContent: "space-between",
        gap: 2,
        p: 1.5,
        pl: 2.25,
        border: `1px solid ${glaze.cobalt}`,
        borderRadius: "18px",
        bgcolor: glaze.card,
      }}
    >
      <Box sx={{ minWidth: 0 }}>
        <Typography sx={{ fontSize: 11.5, letterSpacing: ".14em", fontWeight: 600, color: glaze.muted, textTransform: "uppercase" }}>
          {t("search.summary.stayLabel")}
        </Typography>
        <Typography sx={{ fontFamily: serif, fontSize: 18, lineHeight: 1.3 }} noWrap>
          {stay.start} – {stay.end}
        </Typography>
        <Typography sx={{ fontSize: 13, color: "text.secondary" }}>
          {t("search.summary.nights", { count: stay.nights })} · {t("search.summary.guests", { count: stay.guests })}
        </Typography>
      </Box>
      <Button variant={editing ? "contained" : "outlined"} onClick={onToggle} aria-expanded={editing} aria-controls="modify-search" sx={{ flex: "none" }}>
        {editing ? t("search.summary.done") : t("search.summary.edit")}
      </Button>
    </Box>
  );
};

export default StaySummary;
