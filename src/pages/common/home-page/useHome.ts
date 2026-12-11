import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import useForm from "@hooks/useForm";
import { useQuery } from "@tanstack/react-query";
import { useMediaQuery, useTheme } from "@mui/material";
import { buildDefaultSearchParams } from "@utils/dateRange";
import useSnackbar from "@hooks/useSnackbar";
import { sleep } from "@utils/sleep";
import { formatDateInput } from "@utils/format";
import type { SearchBookingFilter } from "@constant/internal/SearchBookingFilter";
import GuestRoomTypeService from "@services/guest/roomType.service";
import { useTranslation } from "react-i18next";

export type GuestFilter = "all" | "small" | "medium" | "large";
export const guestFilters: GuestFilter[] = ["all", "small", "medium", "large"];
const guestFilterMatch: Record<GuestFilter, (capacity: number) => boolean> = {
  all: () => true,
  small: (c) => c <= 2,
  medium: (c) => c >= 3 && c <= 4,
  large: (c) => c >= 5,
};

const useHome = () => {
  const { t } = useTranslation("client");
  const today = new Date();
  const tomorrow = new Date();
  tomorrow.setDate(today.getDate() + 1);

  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const { alert, showError, closeSnackbar } = useSnackbar();

  const { form, errors, onChangeField, onSubmit } =
    useForm<SearchBookingFilter>(
      {
        startDate: formatDateInput(today.toISOString()),
        endDate: formatDateInput(tomorrow.toISOString()),
        capacity: 1,
      },

      (f) => {
        const errors: Partial<Record<keyof SearchBookingFilter, string>> = {};

        if (!f.startDate) errors.startDate = t("home.search.validation.checkInRequired");
        if (!f.endDate) errors.endDate = t("home.search.validation.checkOutRequired");

        if (Object.keys(errors).length > 0) {
          showError(t("home.search.validation.dateRangeRequired"));
        }

        return errors;
      },

      (form) => {
        navigate("/search", {
          state: {
            ...form,
          },
        });
      },
    );
  const { data, isLoading: loading } = useQuery({
    queryKey: ["roomTypes"],
    queryFn: async () => {
      await sleep(500);
      return GuestRoomTypeService.getList({
        page: 1,
        limit: 20,
        ...form,
      });
    },
  });

  const roomTypes = useMemo(() => data?.data ?? [], [data]);

  const [guestFilter, setGuestFilter] = useState<GuestFilter>("all");
  const [selectedRoomId, setSelectedRoomId] = useState<number | null>(null);
  const filteredRooms = useMemo(
    () => roomTypes.filter((r) => guestFilterMatch[guestFilter](Number(r.capacity))),
    [roomTypes, guestFilter],
  );
  const selectedRoom = filteredRooms.find((r) => r.id === selectedRoomId) ?? filteredRooms[0] ?? null;
  const onChangeGuestFilter = (value: GuestFilter) => {
    setGuestFilter(value);
    setSelectedRoomId(null);
  };
  const onViewRoom = (roomTypeId: number) => navigate(`/room-detail/${roomTypeId}`);

  const onClickSeeAll = () => {
    const dateRange = buildDefaultSearchParams();
    navigate("/booking", {
      state: {
        ...dateRange,
      },
    });
  };
  const onClickRoomCard = (capacity: number) => {
    const dateRange = buildDefaultSearchParams(capacity);
    navigate("/search", {
      state: {
        ...dateRange,
      },
    });
  };

  return {
    loading,
    rooms: roomTypes,
    filteredRooms,
    selectedRoom,
    guestFilter,
    onChangeGuestFilter,
    onSelectRoom: setSelectedRoomId,
    onViewRoom,
    form,
    onChange: onChangeField,
    onSubmit,
    errors,
    isMobile,
    onClickSeeAll,
    alert,
    closeSnackbar,
    onClickRoomCard,
  };
};

export type HomeState = ReturnType<typeof useHome>;
export default useHome;
