import { useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";
import { Add } from "@mui/icons-material";
import { useQuery } from "@tanstack/react-query";
import dayjs, { type Dayjs } from "dayjs";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import StaffBookingService from "@services/staff/booking.service";
import type { BookingStatus } from "@enums/BookingStatus";
import type {
  RoomCalendarBooking,
  RoomCalendarRoom,
} from "@constant/response/RoomCalendarResponse";

const DAYS = 14;
const ROOM_COL = 168;
const ROW_HEIGHT = 52;

/** Statuses shown on the calendar, in legend order. */
const LEGEND: BookingStatus[] = ["CHECKED_IN", "CONFIRMED", "PENDING", "OVERDUE", "CHECKED_OUT", "CANCELLED"];

const BAR_STYLE: Record<string, { bg: string; fg: string; border?: string }> = {
  CHECKED_IN: { bg: "#1D6FC2", fg: "#FFFFFF" },
  CONFIRMED: { bg: "#EAF4FF", fg: "#1D4F8C", border: "#9CC3EE" },
  PENDING: { bg: "#FFF5E5", fg: "#9A6518", border: "#F3C98B" },
  OVERDUE: { bg: "#FEF3F2", fg: "#B42318", border: "#F7B5AE" },
  CHECKED_OUT: { bg: "#F2F4F7", fg: "#475467", border: "#D0D5DD" },
  CANCELLED: { bg: "#FFFFFF", fg: "#98A2B3", border: "#D0D5DD" },
};

const startOfWeek = (day: Dayjs) => day.subtract((day.day() + 6) % 7, "day").startOf("day");

const RoomCalendarPage = () => {
  const { t } = useTranslation(["roomCalendar", "bookings"]);
  const navigate = useNavigate();
  const today = dayjs().startOf("day");
  const [from, setFrom] = useState(() => startOfWeek(today));
  const [roomTypeId, setRoomTypeId] = useState<number | null>(null);
  const [hidden, setHidden] = useState<Set<BookingStatus>>(() => new Set());
  const to = from.add(DAYS, "day");
  const days = useMemo(() => Array.from({ length: DAYS }, (_, i) => from.add(i, "day")), [from]);
  const weekdays = t("weekdays", { returnObjects: true }) as string[];

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["room-calendar", from.format("YYYY-MM-DD")],
    queryFn: () => StaffBookingService.calendar({ from: from.format("YYYY-MM-DD"), to: to.format("YYYY-MM-DD") }),
  });

  const roomTypes = useMemo(() => {
    const map = new Map<number, string>();
    data?.rooms.forEach((room) => map.set(room.roomType.id, room.roomType.name));
    return [...map];
  }, [data]);

  const rooms = useMemo(
    () => (data?.rooms ?? []).filter((room) => roomTypeId == null || room.roomType.id === roomTypeId),
    [data, roomTypeId],
  );

  const bookingsByRoom = useMemo(() => {
    const map = new Map<number, RoomCalendarBooking[]>();
    data?.bookings
      .filter((booking) => !hidden.has(booking.status))
      .forEach((booking) => map.set(booking.roomId, [...(map.get(booking.roomId) ?? []), booking]));
    return map;
  }, [data, hidden]);

  /** Free rooms per night for the rooms currently shown (follows the room type filter). */
  const freeByDay = useMemo(
    () =>
      days.map((day) => {
        const taken = new Set(
          (data?.bookings ?? [])
            .filter(
              (booking) =>
                ["PENDING", "CONFIRMED", "OVERDUE", "CHECKED_IN"].includes(booking.status) &&
                !day.isBefore(dayjs(booking.checkInDate)) &&
                day.isBefore(dayjs(booking.checkOutDate)),
            )
            .map((booking) => booking.roomId),
        );
        return rooms.filter((room) => room.status !== "OUT_OF_SERVICE" && !taken.has(room.id)).length;
      }),
    [data, days, rooms],
  );

  const toggleStatus = (status: BookingStatus) =>
    setHidden((current) => {
      const next = new Set(current);
      if (next.has(status)) next.delete(status);
      else next.add(status);
      return next;
    });

  /** Bar position in day columns: arrival and departure are mid-cell. */
  const barPosition = (booking: RoomCalendarBooking) => {
    const start = Math.max(dayjs(booking.checkInDate).diff(from, "day") + 0.5, 0);
    const end = Math.min(dayjs(booking.checkOutDate).diff(from, "day") + 0.5, DAYS);
    return { left: `${(start / DAYS) * 100}%`, width: `calc(${((end - start) / DAYS) * 100}% - 4px)` };
  };

  const isNightTaken = (room: RoomCalendarRoom, day: Dayjs) =>
    (bookingsByRoom.get(room.id) ?? []).some(
      (booking) =>
        !["CANCELLED", "CHECKED_OUT", "NO_SHOW"].includes(booking.status) &&
        !day.isBefore(dayjs(booking.checkInDate)) &&
        day.isBefore(dayjs(booking.checkOutDate)),
    );

  const createAt = (room: RoomCalendarRoom, day: Dayjs) =>
    navigate("/manager/bookings", {
      state: {
        create: {
          roomTypeId: room.roomType.id,
          roomId: room.id,
          checkInDate: day.format("YYYY-MM-DD"),
          checkOutDate: day.add(1, "day").format("YYYY-MM-DD"),
        },
      },
    });

  const openBooking = (booking: RoomCalendarBooking) =>
    navigate("/manager/bookings", { state: { bookingId: String(booking.id) } });

  const gridColumns = `${ROOM_COL}px repeat(${DAYS}, minmax(56px, 1fr))`;
  const todayIndex = today.diff(from, "day");
  const cellBg = (index: number) => (index === todayIndex ? "#EFF8FF" : index % 7 >= 5 ? "#FAFBFC" : "#FFFFFF");

  return (
    <>
      <Stack direction={{ xs: "column", md: "row" }} justifyContent="space-between" gap={2} sx={{ mb: 2.5 }}>
        <Box>
          <Typography component="h1" sx={{ color: "#163B47", fontSize: { xs: 26, md: 29 }, fontWeight: 700 }}>{t("title")}</Typography>
          <Typography sx={{ mt: 0.5, color: "#667085", fontSize: 13.5 }}>
            {t("subtitle", { from: from.format("DD/MM"), to: to.subtract(1, "day").format("DD/MM/YYYY") })}
          </Typography>
        </Box>
        <Stack direction="row" gap={1} alignItems="center" flexWrap="wrap">
          <Button variant="outlined" onClick={() => setFrom(from.subtract(7, "day"))}>{t("prev")}</Button>
          <Button variant="outlined" onClick={() => setFrom(startOfWeek(today))}>{t("today")}</Button>
          <Button variant="outlined" onClick={() => setFrom(from.add(7, "day"))}>{t("next")}</Button>
          <Button variant="contained" startIcon={<Add />} onClick={() => navigate("/manager/bookings", { state: { create: { checkInDate: today.format("YYYY-MM-DD"), checkOutDate: today.add(1, "day").format("YYYY-MM-DD") } } })}>{t("create")}</Button>
        </Stack>
      </Stack>

      <Stack direction={{ xs: "column", lg: "row" }} justifyContent="space-between" gap={1.5} sx={{ mb: 2 }}>
        <Stack direction="row" gap={1} flexWrap="wrap">
          <Chip label={t("allRooms")} color={roomTypeId == null ? "primary" : "default"} onClick={() => setRoomTypeId(null)} />
          {roomTypes.map(([id, name]) => (
            <Chip key={id} label={name} color={roomTypeId === id ? "primary" : "default"} onClick={() => setRoomTypeId(id)} />
          ))}
        </Stack>
        <Stack direction="row" gap={1} flexWrap="wrap">
          {LEGEND.map((status) => (
            <Chip
              key={status}
              size="small"
              variant="outlined"
              onClick={() => toggleStatus(status)}
              aria-pressed={!hidden.has(status)}
              label={t(`status.${status}`, { ns: "bookings" })}
              icon={<Box component="span" sx={{ width: 10, height: 10, borderRadius: "3px", bgcolor: BAR_STYLE[status].bg, border: `1px solid ${BAR_STYLE[status].border ?? BAR_STYLE[status].bg}`, ml: "8px !important" }} />}
              sx={{ opacity: hidden.has(status) ? 0.45 : 1, bgcolor: "#FFFFFF" }}
            />
          ))}
        </Stack>
      </Stack>

      {isLoading && <Stack alignItems="center" py={8}><CircularProgress size={28} /></Stack>}
      {isError && (
        <Alert severity="error" action={<Button color="inherit" size="small" onClick={() => refetch()}>{t("retry")}</Button>}>{t("loadFailed")}</Alert>
      )}

      {data && (
        <Box className="admin-scrollbar" sx={{ overflowX: "auto", border: "1px solid #E4E7EC", borderRadius: "12px", bgcolor: "#FFFFFF" }}>
          <Box sx={{ minWidth: ROOM_COL + DAYS * 56 }}>
            {/* Header */}
            <Box sx={{ display: "grid", gridTemplateColumns: gridColumns, borderBottom: "1px solid #E4E7EC", position: "sticky", top: 0, zIndex: 2, bgcolor: "#FFFFFF" }}>
              <Box sx={{ px: 2, py: 1.25, fontSize: 12.5, fontWeight: 700, color: "#667085", position: "sticky", left: 0, bgcolor: "#FFFFFF", zIndex: 1 }}>{t("room")}</Box>
              {days.map((day, index) => (
                <Box key={index} sx={{ py: 1, textAlign: "center", bgcolor: cellBg(index), borderLeft: "1px solid #F2F4F7" }}>
                  <Typography sx={{ fontSize: 11.5, color: "#667085", fontWeight: 600 }}>{weekdays[day.day()]}</Typography>
                  <Typography sx={{ fontSize: 15, fontWeight: 700, color: index === todayIndex ? "#1D6FC2" : "#163B47" }}>{day.format("DD")}</Typography>
                </Box>
              ))}
            </Box>

            {rooms.length === 0 && <Typography sx={{ p: 3, color: "#667085" }}>{t("empty")}</Typography>}

            {/* Rooms */}
            {rooms.map((room) => (
              <Box key={room.id} sx={{ display: "grid", gridTemplateColumns: gridColumns, borderBottom: "1px solid #F2F4F7", height: ROW_HEIGHT }}>
                <Box sx={{ px: 2, display: "flex", flexDirection: "column", justifyContent: "center", position: "sticky", left: 0, zIndex: 1, bgcolor: "#FFFFFF", borderRight: "1px solid #E4E7EC" }}>
                  <Typography sx={{ fontSize: 14, fontWeight: 700, color: "#163B47" }}>{room.name ?? `#${room.id}`}</Typography>
                  <Typography noWrap sx={{ fontSize: 11.5, color: room.status === "OUT_OF_SERVICE" ? "#B42318" : "#667085" }}>
                    {room.status === "OUT_OF_SERVICE" ? t("outOfService") : room.roomType.name}
                  </Typography>
                </Box>
                <Box sx={{ gridColumn: `2 / span ${DAYS}`, position: "relative", display: "grid", gridTemplateColumns: `repeat(${DAYS}, 1fr)` }}>
                  {days.map((day, index) => {
                    const free = room.status !== "OUT_OF_SERVICE" && !isNightTaken(room, day) && !day.isBefore(today);
                    return (
                      <Box
                        key={index}
                        role={free ? "button" : undefined}
                        aria-label={free ? `${t("create")} ${room.name} ${day.format("DD/MM")}` : undefined}
                        onClick={free ? () => createAt(room, day) : undefined}
                        sx={{
                          bgcolor: room.status === "OUT_OF_SERVICE" ? "#F9FAFB" : cellBg(index),
                          borderLeft: "1px solid #F2F4F7",
                          cursor: free ? "pointer" : "default",
                          "&:hover": free ? { bgcolor: "#F0F7FF" } : undefined,
                        }}
                      />
                    );
                  })}
                  {(bookingsByRoom.get(room.id) ?? []).map((booking) => {
                    const style = BAR_STYLE[booking.status] ?? BAR_STYLE.CHECKED_OUT;
                    return (
                      <Tooltip
                        key={booking.id}
                        title={`${booking.bookingCode} · ${booking.guestName} · ${dayjs(booking.checkInDate).format("DD/MM")} → ${dayjs(booking.checkOutDate).format("DD/MM")} · ${t(`status.${booking.status}`, { ns: "bookings" })}`}
                      >
                        <Box
                          component="button"
                          type="button"
                          onClick={() => openBooking(booking)}
                          sx={{
                            position: "absolute",
                            top: 9,
                            height: ROW_HEIGHT - 18,
                            ...barPosition(booking),
                            ml: "2px",
                            px: 1,
                            border: `1px solid ${style.border ?? style.bg}`,
                            borderStyle: booking.status === "CANCELLED" ? "dashed" : "solid",
                            borderRadius: "8px",
                            bgcolor: style.bg,
                            color: style.fg,
                            font: "inherit",
                            fontSize: 12.5,
                            fontWeight: 600,
                            textAlign: "left",
                            whiteSpace: "nowrap",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            textDecoration: booking.status === "CANCELLED" ? "line-through" : "none",
                            cursor: "pointer",
                            zIndex: 1,
                          }}
                        >
                          {booking.guestName}
                        </Box>
                      </Tooltip>
                    );
                  })}
                </Box>
              </Box>
            ))}

            {/* Free rooms per night */}
            <Box sx={{ display: "grid", gridTemplateColumns: gridColumns, bgcolor: "#F9FAFB" }}>
              <Box sx={{ px: 2, py: 1.25, fontSize: 12.5, fontWeight: 700, color: "#344054", position: "sticky", left: 0, bgcolor: "#F9FAFB" }}>{t("freeRooms")}</Box>
              {freeByDay.map((free, index) => (
                <Box key={index} sx={{ py: 1.25, textAlign: "center", fontSize: 13.5, fontWeight: 700, color: free === 0 ? "#B42318" : "#163B47", bgcolor: index === todayIndex ? "#EFF8FF" : undefined }}>
                  {free}
                </Box>
              ))}
            </Box>
          </Box>
        </Box>
      )}
      <Typography sx={{ mt: 1.5, fontSize: 12.5, color: "#667085" }}>{t("hint")}</Typography>
    </>
  );
};

export default RoomCalendarPage;
