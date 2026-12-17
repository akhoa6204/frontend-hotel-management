import { Search } from "@mui/icons-material";
import {
  Box,
  Chip,
  ClickAwayListener,
  InputAdornment,
  ListItemButton,
  Paper,
  Popper,
  TextField,
  Typography,
} from "@mui/material";
import { useQuery } from "@tanstack/react-query";
import dayjs from "dayjs";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import useAuth from "@hooks/useAuth";
import { StaffSearchService } from "@services/staff/search.service";

const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <Box sx={{ py: 0.5 }}>
    <Typography sx={{ px: 1.5, py: 0.5, color: "#667085", fontSize: 11, fontWeight: 700, letterSpacing: "0.06em", textTransform: "uppercase" }}>
      {title}
    </Typography>
    {children}
  </Box>
);

const Row = ({ primary, secondary, onClick, badge }: { primary: string; secondary?: string; onClick: () => void; badge?: ReactNode }) => (
  <ListItemButton onClick={onClick} sx={{ py: 0.75, px: 1.5, gap: 1 }}>
    <Box sx={{ minWidth: 0, flex: 1 }}>
      <Typography noWrap sx={{ fontSize: 13.5, fontWeight: 600, color: "#1F2937" }}>{primary}</Typography>
      {secondary && <Typography noWrap sx={{ fontSize: 12, color: "#667085" }}>{secondary}</Typography>}
    </Box>
    {badge}
  </ListItemButton>
);

const vipChip = <Chip size="small" label="VIP" sx={{ height: 20, bgcolor: "#FEF0C7", color: "#93370D", fontWeight: 700, fontSize: 11 }} />;

/** Search box for the admin area: bookings, guests, rooms and invoices in one place. */
const GlobalSearch = () => {
  const { t } = useTranslation("search");
  const navigate = useNavigate();
  const { user } = useAuth();
  const isAdmin = user?.roleName === "ADMIN";
  const anchor = useRef<HTMLDivElement | null>(null);
  const [text, setText] = useState("");
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setQuery(text.trim()), 300);
    return () => window.clearTimeout(timer);
  }, [text]);

  const { data, isFetching } = useQuery({
    queryKey: ["global-search", query],
    queryFn: () => StaffSearchService.search(query),
    enabled: query.length >= 2,
    staleTime: 15_000,
  });

  const go = (path: string, state?: unknown) => {
    setOpen(false);
    setText("");
    navigate(path, state ? { state } : undefined);
  };

  const empty = data && !data.bookings.length && !data.guests.length && !data.rooms.length && !data.invoices.length;

  return (
    <ClickAwayListener onClickAway={() => setOpen(false)}>
      <Box ref={anchor} sx={{ width: { xs: "100%", md: 380 } }}>
        <TextField
          size="small"
          fullWidth
          value={text}
          placeholder={t("placeholder")}
          onFocus={() => setOpen(true)}
          onChange={(event) => {
            setText(event.target.value);
            setOpen(true);
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape") setOpen(false);
          }}
          inputProps={{ "aria-label": t("placeholder") }}
          InputProps={{ startAdornment: <InputAdornment position="start"><Search fontSize="small" /></InputAdornment> }}
          sx={{ "& .MuiOutlinedInput-root": { bgcolor: "#FFFFFF", borderRadius: "8px" } }}
        />
        <Popper open={open && query.length >= 2} anchorEl={anchor.current} placement="bottom-start" sx={{ zIndex: 1400, width: anchor.current?.offsetWidth ?? 380 }}>
          <Paper elevation={6} sx={{ mt: 0.5, maxHeight: "70vh", overflowY: "auto", borderRadius: "10px" }}>
            {isFetching && !data && <Typography sx={{ p: 1.5, fontSize: 13, color: "#667085" }}>{t("loading")}</Typography>}
            {empty && <Typography sx={{ p: 1.5, fontSize: 13, color: "#667085" }}>{t("empty")}</Typography>}
            {!!data?.bookings.length && (
              <Section title={t("bookings")}>
                {data.bookings.map((row) => (
                  <Row key={`b${row.id}`} primary={`${row.bookingCode} · ${row.guestName}`}
                    secondary={`${row.room?.name ?? ""} · ${dayjs(row.checkIn).format("DD/MM")} → ${dayjs(row.checkOut).format("DD/MM")} · ${t(`status.${row.status}`, { defaultValue: row.status })}`}
                    badge={row.guest?.vip ? vipChip : undefined}
                    onClick={() => go("/manager/bookings", { bookingId: String(row.id) })} />
                ))}
              </Section>
            )}
            {!!data?.guests.length && (
              <Section title={t("guests")}>
                {data.guests.map((row) => (
                  <Row key={`g${row.id}`} primary={row.fullName} secondary={[row.phone, row.email].filter(Boolean).join(" · ")}
                    badge={row.vip ? vipChip : undefined} onClick={() => go(`/manager/guests/${row.id}`)} />
                ))}
              </Section>
            )}
            {!!data?.rooms.length && (
              <Section title={t("rooms")}>
                {data.rooms.map((row) => (
                  <Row key={`r${row.id}`} primary={`${t("room")} ${row.name ?? row.id}`} secondary={[row.roomType, row.floor != null ? t("floor", { floor: row.floor }) : null].filter(Boolean).join(" · ")}
                    onClick={() => go(isAdmin ? "/manager/rooms" : "/manager/room-calendar")} />
                ))}
              </Section>
            )}
            {!!data?.invoices.length && (
              <Section title={t("invoices")}>
                {data.invoices.map((row) => (
                  <Row key={`i${row.id}`} primary={row.invoiceCode} secondary={[row.bookingCode, row.guestName].filter(Boolean).join(" · ")}
                    onClick={() => go(`/manager/invoices/${row.id}/print`)} />
                ))}
              </Section>
            )}
          </Paper>
        </Popper>
      </Box>
    </ClickAwayListener>
  );
};

export default GlobalSearch;
