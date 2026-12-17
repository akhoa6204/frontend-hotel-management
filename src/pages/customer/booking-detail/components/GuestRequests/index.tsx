import { useState } from "react";
import { Alert, Box, Button, Chip, MenuItem, Stack, TextField, Typography } from "@mui/material";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import dayjs from "dayjs";
import { useTranslation } from "react-i18next";
import GuestRequestService from "@services/guest/guestRequest.service";
import { GUEST_REQUEST_TYPES, type GuestRequestType } from "@constant/response/GuestRequestResponse";
import { glaze } from "../../../../../clientTheme";

const getErrorMessage = (error: unknown, fallback: string) => {
  const candidate = error as { response?: { data?: { message?: string } } } | null;
  return candidate?.response?.data?.message || fallback;
};

/** Lets a checked-in guest ask the hotel for something and follow it up. */
const GuestRequests = ({ bookingId }: { bookingId: number | string }) => {
  const { t } = useTranslation("client");
  const queryClient = useQueryClient();
  const [type, setType] = useState<GuestRequestType>("AMENITY");
  const [content, setContent] = useState("");
  const [message, setMessage] = useState<{ severity: "success" | "error"; text: string } | null>(null);
  const key = ["my-guest-requests", bookingId];
  const list = useQuery({ queryKey: key, queryFn: () => GuestRequestService.list(bookingId), refetchInterval: 60_000 });

  const mCreate = useMutation({
    mutationFn: () => GuestRequestService.create(bookingId, { type, content: content.trim() }),
    onSuccess: () => { setContent(""); setMessage({ severity: "success", text: t("bookingDetail.requests.sent") }); queryClient.invalidateQueries({ queryKey: key }); },
    onError: (error) => setMessage({ severity: "error", text: getErrorMessage(error, t("bookingDetail.requests.failed")) }),
  });
  const mCancel = useMutation({
    mutationFn: (requestId: number) => GuestRequestService.cancel(bookingId, requestId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key }),
    onError: (error) => setMessage({ severity: "error", text: getErrorMessage(error, t("bookingDetail.requests.failed")) }),
  });

  return (
    <Box component="section" aria-labelledby="guest-requests-title" sx={{ mt: 2.5, p: { xs: 2.5, sm: 3 }, border: `1px solid ${glaze.line}`, borderRadius: "22px" }}>
      <Typography id="guest-requests-title" variant="h5" component="h2">{t("bookingDetail.requests.title")}</Typography>
      <Typography color="text.secondary" sx={{ mt: 0.5, mb: 2 }}>{t("bookingDetail.requests.description")}</Typography>

      <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} alignItems={{ sm: "flex-start" }}>
        <TextField select size="small" label={t("bookingDetail.requests.type")} value={type} onChange={(event) => setType(event.target.value as GuestRequestType)} sx={{ minWidth: 180 }}>
          {GUEST_REQUEST_TYPES.map((value) => <MenuItem key={value} value={value}>{t(`bookingDetail.requests.types.${value}`)}</MenuItem>)}
        </TextField>
        <TextField size="small" fullWidth multiline maxRows={4} label={t("bookingDetail.requests.content")} placeholder={t("bookingDetail.requests.placeholder")} value={content} inputProps={{ maxLength: 500 }} onChange={(event) => setContent(event.target.value)} />
        <Button variant="contained" disabled={!content.trim() || mCreate.isPending} onClick={() => mCreate.mutate()} sx={{ flexShrink: 0 }}>{t("bookingDetail.requests.send")}</Button>
      </Stack>
      {message && <Alert severity={message.severity} onClose={() => setMessage(null)} sx={{ mt: 1.5 }}>{message.text}</Alert>}

      <Stack spacing={1.25} sx={{ mt: 2.5 }}>
        {(list.data ?? []).map((request) => (
          <Stack key={request.id} direction="row" justifyContent="space-between" alignItems="flex-start" spacing={2} sx={{ py: 1.25, borderTop: `1px solid ${glaze.lineSoft}` }}>
            <Box sx={{ minWidth: 0 }}>
              <Typography fontWeight={600}>{t(`bookingDetail.requests.types.${request.type}`)} · <Box component="span" sx={{ fontWeight: 400 }}>{request.content}</Box></Typography>
              <Typography variant="body2" color="text.secondary">
                {dayjs(request.createdAt).format("DD/MM HH:mm")}
                {request.note ? ` · ${request.note}` : ""}
              </Typography>
            </Box>
            <Stack direction="row" spacing={1} alignItems="center" sx={{ flexShrink: 0 }}>
              <Chip size="small" label={t(`bookingDetail.requests.status.${request.status}`)} color={request.status === "DONE" ? "success" : request.status === "IN_PROGRESS" ? "info" : "default"} />
              {request.status === "OPEN" && <Button size="small" color="inherit" disabled={mCancel.isPending} onClick={() => mCancel.mutate(request.id)}>{t("bookingDetail.requests.withdraw")}</Button>}
            </Stack>
          </Stack>
        ))}
        {list.data?.length === 0 && <Typography variant="body2" color="text.secondary">{t("bookingDetail.requests.empty")}</Typography>}
      </Stack>
    </Box>
  );
};

export default GuestRequests;
