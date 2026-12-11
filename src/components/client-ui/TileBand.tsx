import { Box, type BoxProps } from "@mui/material";
import { glaze } from "../../clientTheme";

const quatrefoil = (color: string) =>
  `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='48' height='48' viewBox='0 0 48 48'><g fill='none' stroke='${color}' stroke-width='1.2'><path d='M24 6c5 0 8 4 8 9-5 0-8-4-8-9zM24 6c-5 0-8 4-8 9 5 0 8-4 8-9zM24 42c5 0 8-4 8-9-5 0-8 4-8 9zM24 42c-5 0-8-4-8-9 5 0 8 4 8 9zM6 24c0-5 4-8 9-8 0 5-4 8-9 8zM6 24c0 5 4 8 9 8 0-5-4-8-9-8zM42 24c0-5-4-8-9-8 0 5 4 8 9 8zM42 24c0 5-4 8-9 8 0-5 4-8 9-8z'/><circle cx='24' cy='24' r='3'/><path d='M0 0h48v48H0z' stroke-opacity='.35'/></g></svg>`,
  )}")`;

/** Background of repeating cobalt tiles. Use as a band or a whole-page backdrop. */
export const tileBackground = (color: string = glaze.cobalt, opacity = 0.18) => ({
  backgroundImage: quatrefoil(color),
  backgroundSize: "48px 48px",
  opacity,
});

type TileBandProps = BoxProps & { height?: number | string; tone?: "cobalt" | "light" };

/** Thin decorative strip of tiles, used between sections. */
const TileBand = ({ height = 20, tone = "cobalt", sx, ...rest }: TileBandProps) => (
  <Box
    aria-hidden
    sx={{
      height,
      backgroundColor: tone === "cobalt" ? glaze.cobalt : glaze.bg,
      backgroundImage: quatrefoil(tone === "cobalt" ? glaze.bg : glaze.cobalt),
      backgroundSize: `${typeof height === "number" ? height * 2 : 40}px`,
      backgroundPosition: "center",
      ...sx,
    }}
    {...rest}
  />
);

export default TileBand;
