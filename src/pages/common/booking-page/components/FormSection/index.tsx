import { Box, Typography } from "@mui/material";
import type { ReactNode } from "react";
import { glaze, serif } from "../../../../../clientTheme";

interface Props { id: string; index: number; title: ReactNode; description?: ReactNode; children: ReactNode }

/** Numbered card that groups one part of the booking form. */
const FormSection = ({ id, index, title, description, children }: Props) => (
  <Box component="section" aria-labelledby={id} sx={{ p: { xs: 2.5, sm: 3.5 }, border: `1px solid ${glaze.line}`, borderRadius: "22px", bgcolor: glaze.card }}>
    <Box sx={{ display: "flex", gap: 1.75, alignItems: "flex-start" }}>
      <Box aria-hidden sx={{ flex: "none", fontFamily: serif, fontStyle: "italic", fontSize: 22, color: glaze.cobalt, lineHeight: 1.3, width: 28 }}>
        {String(index).padStart(2, "0")}
      </Box>
      <Box sx={{ minWidth: 0 }}>
        <Typography id={id} variant="h5" component="h2">{title}</Typography>
        {description && <Typography color="text.secondary" sx={{ mt: 0.75, lineHeight: 1.7, fontSize: 15 }}>{description}</Typography>}
      </Box>
    </Box>
    <Box sx={{ mt: 2.5, pl: { sm: "44px" } }}>{children}</Box>
  </Box>
);

export default FormSection;
