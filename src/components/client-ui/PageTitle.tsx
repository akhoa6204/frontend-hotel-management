import { Box, Typography, type SxProps, type Theme } from "@mui/material";
import type { ReactNode } from "react";
import { glaze } from "../../clientTheme";

type PageTitleProps = {
  eyebrow?: ReactNode;
  title: ReactNode;
  /** Words shown in italic after the title, as in the approved design. */
  emphasis?: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  align?: "left" | "center";
  component?: "h1" | "h2" | "h3";
  sx?: SxProps<Theme>;
};

export const Eyebrow = ({ children }: { children: ReactNode }) => (
  <Typography variant="overline" component="p" sx={{ color: glaze.cobalt, display: "flex", alignItems: "center", gap: 1.25 }}>
    <Box component="span" aria-hidden sx={{ width: 22, height: "1px", bgcolor: glaze.cobalt }} />
    {children}
  </Typography>
);

/** Section or page heading: small eyebrow line, serif title with optional italic tail. */
const PageTitle = ({ eyebrow, title, emphasis, description, action, align = "left", component = "h1", sx }: PageTitleProps) => (
  <Box
    sx={{
      display: "flex",
      flexDirection: { xs: "column", md: action ? "row" : "column" },
      alignItems: { xs: align === "center" ? "center" : "flex-start", md: action ? "flex-end" : align === "center" ? "center" : "flex-start" },
      justifyContent: "space-between",
      textAlign: align,
      gap: 2,
      ...sx,
    }}
  >
    <Box sx={{ maxWidth: 720 }}>
      {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
      <Typography variant={component === "h1" ? "h2" : "h3"} component={component} sx={{ mt: eyebrow ? 1 : 0 }}>
        {title}
        {emphasis && (
          <>
            {" "}
            <Box component="em" sx={{ fontStyle: "italic", color: glaze.cobalt }}>
              {emphasis}
            </Box>
          </>
        )}
      </Typography>
      {description && (
        <Typography sx={{ mt: 1.25, color: "text.secondary", lineHeight: 1.7 }}>{description}</Typography>
      )}
    </Box>
    {action}
  </Box>
);

export default PageTitle;
