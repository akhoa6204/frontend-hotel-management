import { useRef } from "react";
import { Box, Button, IconButton, Stack, Typography } from "@mui/material";
import { AddPhotoAlternateOutlined, Close } from "@mui/icons-material";
import { useTranslation } from "react-i18next";

import { ACCEPT, MAX_PHOTOS_PER_TICKET, MAX_PHOTOS_PER_UPLOAD, MAX_SIZE } from "./photoRules";

interface Photo {
  key: string | number;
  url: string;
  onRemove?: () => void;
}

/** Thumbnails plus an "add photos" button. Files are checked here (type, 5 MB) before upload. */
export function PhotoGrid({ photos, disabled }: { photos: Photo[]; disabled?: boolean }) {
  if (photos.length === 0) return null;
  return (
    <Stack direction="row" flexWrap="wrap" gap={1}>
      {photos.map((photo) => (
        <Box key={photo.key} sx={{ position: "relative", width: 84, height: 84, borderRadius: "8px", overflow: "hidden", border: "1px solid #E4E7EC" }}>
          <Box component="a" href={photo.url} target="_blank" rel="noreferrer">
            <Box component="img" src={photo.url} alt="" sx={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
          </Box>
          {photo.onRemove && (
            <IconButton
              size="small"
              aria-label="remove photo"
              disabled={disabled}
              onClick={photo.onRemove}
              sx={{ position: "absolute", top: 2, right: 2, p: 0.25, bgcolor: "rgba(16,24,40,.6)", color: "#fff", "&:hover": { bgcolor: "rgba(16,24,40,.8)" } }}
            >
              <Close sx={{ fontSize: 14 }} />
            </IconButton>
          )}
        </Box>
      ))}
    </Stack>
  );
}

interface PickerProps {
  remaining: number;
  disabled?: boolean;
  onPick: (files: File[]) => void;
  onInvalid: (message: string) => void;
}

export function AddPhotosButton({ remaining, disabled, onPick, onInvalid }: PickerProps) {
  const { t } = useTranslation("maintenance");
  const input = useRef<HTMLInputElement>(null);
  const limit = Math.min(remaining, MAX_PHOTOS_PER_UPLOAD);

  const pick = (list: FileList | null) => {
    const files = Array.from(list ?? []);
    if (input.current) input.current.value = "";
    if (files.length === 0) return;
    if (files.some((file) => !ACCEPT.includes(file.type) || file.size > MAX_SIZE)) return onInvalid(t("photos.invalid"));
    if (files.length > limit) return onInvalid(t("photos.tooMany", { count: limit }));
    onPick(files);
  };

  return (
    <Stack direction="row" alignItems="center" gap={1.5}>
      <Button size="small" variant="outlined" startIcon={<AddPhotoAlternateOutlined />} disabled={disabled || limit <= 0} onClick={() => input.current?.click()}>
        {t("photos.add")}
      </Button>
      <Typography sx={{ fontSize: 12.5, color: "#667085" }}>{t("photos.hint", { max: MAX_PHOTOS_PER_TICKET })}</Typography>
      <input ref={input} hidden type="file" multiple accept={ACCEPT.join(",")} onChange={(e) => pick(e.target.files)} />
    </Stack>
  );
}
