import { Box, type SxProps, type Theme } from "@mui/material";

type BrandMarkProps = {
  /** Rendered height in px; width follows the 4:5 artwork. */
  size?: number;
  /** Any CSS colour; defaults to the current text colour. */
  color?: string;
  /** Accessible name. Leave empty when the hotel name is shown beside the mark. */
  title?: string;
  sx?: SxProps<Theme>;
};

/**
 * Diamond Sea brand mark: an arched window looking out over Mỹ Khê,
 * with the Sơn Trà headland, a diamond rising over the sea and three waves.
 */
const BrandMark = ({ size = 32, color = "currentColor", title, sx }: BrandMarkProps) => (
  <Box
    component="svg"
    viewBox="0 0 120 150"
    role={title ? "img" : undefined}
    aria-label={title}
    aria-hidden={title ? undefined : true}
    sx={{ height: size, width: "auto", display: "block", flex: "none", color, ...sx }}
  >
    <path fillRule="evenodd" fill="currentColor" d="M4 148 V60 A56 56 0 0 1 116 60 V148 Z M12 148 V62 A48 48 0 0 1 108 62 V148 Z" />
    <path fill="currentColor" d="M12 92 Q22 76 34 80 Q40 70 48 78 Q56 82 62 92 Z" />
    <polygon fill="currentColor" points="78,50 88,64 78,78 68,64" />
    <path d="M12 92 H108" stroke="currentColor" strokeWidth="2.2" />
    <path
      d="M20 106 q6.5 -5 13 0 t13 0 t13 0 t13 0 t13 0 t13 0 M26 120 q6.5 -5 13 0 t13 0 t13 0 t13 0 t13 0 M33 134 q6.5 -5 13 0 t13 0 t13 0 t13 0"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.6"
      strokeLinecap="round"
    />
  </Box>
);

export default BrandMark;
