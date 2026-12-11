import { Box, ButtonBase, type SxProps, type Theme } from "@mui/material";
import type { ReactNode } from "react";
import { glaze } from "../../clientTheme";

export type SegmentOption<T extends string | number> = { value: T; label: ReactNode };

type SegmentedControlProps<T extends string | number> = {
  value: T;
  options: SegmentOption<T>[];
  onChange: (value: T) => void;
  ariaLabel: string;
  fullWidth?: boolean;
  sx?: SxProps<Theme>;
};

/** Pill-shaped group of options; the chosen one is filled cobalt. */
function SegmentedControl<T extends string | number>({ value, options, onChange, ariaLabel, fullWidth, sx }: SegmentedControlProps<T>) {
  return (
    <Box
      role="radiogroup"
      aria-label={ariaLabel}
      sx={{
        display: fullWidth ? "grid" : "inline-grid",
        gridAutoFlow: "column",
        gridAutoColumns: "1fr",
        p: 0.5,
        gap: 0.5,
        borderRadius: 999,
        border: `1px solid ${glaze.line}`,
        bgcolor: glaze.card,
        maxWidth: "100%",
        overflowX: "auto",
        ...sx,
      }}
    >
      {options.map((o) => {
        const active = o.value === value;
        return (
          <ButtonBase
            key={String(o.value)}
            role="radio"
            aria-checked={active}
            onClick={() => onChange(o.value)}
            sx={{
              minHeight: 44,
              px: 2,
              borderRadius: 999,
              fontWeight: 600,
              fontSize: 14,
              whiteSpace: "nowrap",
              color: active ? glaze.bg : glaze.ink,
              bgcolor: active ? glaze.cobalt : "transparent",
              transition: "background-color .2s, color .2s",
              "&:hover": { bgcolor: active ? glaze.cobalt : glaze.info },
              "&.Mui-focusVisible": { outline: `2px solid ${glaze.cobaltLight}`, outlineOffset: 2 },
            }}
          >
            {o.label}
          </ButtonBase>
        );
      })}
    </Box>
  );
}

export default SegmentedControl;
