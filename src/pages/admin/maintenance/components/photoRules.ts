import { useEffect, useMemo } from "react";

export const MAX_PHOTOS_PER_UPLOAD = 5;
export const MAX_PHOTOS_PER_TICKET = 10;
export const MAX_SIZE = 5 * 1024 * 1024;
export const ACCEPT = ["image/jpeg", "image/png", "image/webp"];

/** Local previews for files picked before the ticket exists. */
export function useFilePreviews(files: File[]) {
  const urls = useMemo(() => files.map((file) => URL.createObjectURL(file)), [files]);
  useEffect(() => () => urls.forEach((url) => URL.revokeObjectURL(url)), [urls]);
  return urls;
}
