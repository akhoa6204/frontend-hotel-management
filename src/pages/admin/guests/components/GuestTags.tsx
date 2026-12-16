import { Chip, Stack } from "@mui/material";
import { useTranslation } from "react-i18next";
import type { Guest } from "@constant/response/GuestResponse";
import { TAG_STYLE, isForeign } from "../utils";

const GuestTags = ({ guest }: { guest: Guest }) => {
  const { t } = useTranslation("guests");
  const labels: { key: keyof typeof TAG_STYLE; label: string }[] = [
    ...guest.tags.filter((tag) => tag !== "BLACKLIST" && tag !== "CORPORATE").map((tag) => ({ key: tag, label: t(`tags.${tag}`) })),
    ...(guest.stats.returning ? [{ key: "RETURNING" as const, label: t("tags.RETURNING") }] : []),
    ...(guest.tags.includes("CORPORATE") ? [{ key: "CORPORATE" as const, label: t("tags.CORPORATE") }] : []),
    ...(isForeign(guest.nationality) ? [{ key: "FOREIGN" as const, label: t("tags.FOREIGN") }] : []),
    ...(guest.tags.includes("BLACKLIST") ? [{ key: "BLACKLIST" as const, label: t("tags.BLACKLIST") }] : []),
  ];
  return (
    <Stack direction="row" gap={0.5} flexWrap="wrap">
      {labels.map(({ key, label }) => (
        <Chip key={key} size="small" label={label} sx={{ bgcolor: TAG_STYLE[key].bg, color: TAG_STYLE[key].fg, fontWeight: 600, height: 22 }} />
      ))}
    </Stack>
  );
};

export default GuestTags;
