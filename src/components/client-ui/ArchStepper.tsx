import { Box, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import { glaze, serif } from "../../clientTheme";

const steps = ["room", "details", "payment"] as const;

/** Booking progress with arch-shaped markers: choose room → details → payment. */
const ArchStepper = ({ active }: { active: 1 | 2 | 3 }) => {
  const { t } = useTranslation("client");
  return (
    <Box component="ol" aria-label={t("bookingSteps.label")} sx={{ listStyle: "none", m: 0, p: 0, display: "flex", alignItems: "flex-end", gap: { xs: 1, sm: 1.5 } }}>
      {steps.map((key, i) => {
        const n = i + 1;
        const done = n < active;
        const current = n === active;
        return (
          <Box component="li" key={key} aria-current={current ? "step" : undefined} sx={{ display: "flex", alignItems: "flex-end", gap: { xs: 1, sm: 1.5 }, flex: n < steps.length ? 1 : "none", minWidth: 0 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1, minWidth: 0 }}>
              <Box
                aria-hidden
                sx={{
                  flex: "none",
                  width: 30,
                  height: 36,
                  borderRadius: "999px 999px 0 0",
                  border: `1px solid ${glaze.cobalt}`,
                  bgcolor: done || current ? glaze.cobalt : "transparent",
                  color: done || current ? glaze.bg : glaze.cobalt,
                  display: "flex",
                  alignItems: "flex-end",
                  justifyContent: "center",
                  pb: 0.5,
                  fontFamily: serif,
                  fontStyle: "italic",
                  fontSize: 15,
                }}
              >
                {done ? "✓" : n}
              </Box>
              <Typography sx={{ fontSize: { xs: 13, sm: 14 }, fontWeight: current ? 700 : 500, color: current ? glaze.ink : glaze.muted, whiteSpace: "nowrap", display: { xs: current ? "block" : "none", sm: "block" } }}>
                {t(`bookingSteps.${key}`)}
              </Typography>
            </Box>
            {n < steps.length && <Box aria-hidden sx={{ flex: 1, height: "1px", mb: "6px", bgcolor: done ? glaze.cobalt : glaze.line, minWidth: 16 }} />}
          </Box>
        );
      })}
    </Box>
  );
};

export default ArchStepper;
