import { Box, type BoxProps } from "@mui/material";
import { glaze } from "../../clientTheme";

type ArchFrameProps = BoxProps & {
  /** Image source. When missing the frame shows the tile pattern instead. */
  src?: string;
  alt?: string;
  /** Double rim: an outer cobalt line, a gap, then the picture. */
  rim?: boolean;
  ratio?: string;
  onImageError?: () => void;
};

/** Arch-shaped picture frame, the recurring motif of the guest UI. */
const ArchFrame = ({ src, alt = "", rim = true, ratio = "3 / 4", onImageError, sx, children, ...rest }: ArchFrameProps) => (
  <Box
    sx={{
      position: "relative",
      aspectRatio: ratio,
      borderRadius: "999px 999px 0 0",
      border: rim ? `1px solid ${glaze.cobalt}` : "none",
      p: rim ? "7px" : 0,
      pb: 0,
      borderBottom: "none",
      ...sx,
    }}
    {...rest}
  >
    <Box
      sx={{
        width: "100%",
        height: "100%",
        borderRadius: "999px 999px 0 0",
        overflow: "hidden",
        bgcolor: glaze.info,
        backgroundImage: src ? "none" : `radial-gradient(${glaze.lineCool} 1.5px, transparent 1.6px)`,
        backgroundSize: "14px 14px",
      }}
    >
      {src && (
        <Box component="img" src={src} alt={alt} loading="lazy" onError={onImageError} sx={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
      )}
    </Box>
    {children}
  </Box>
);

export default ArchFrame;
