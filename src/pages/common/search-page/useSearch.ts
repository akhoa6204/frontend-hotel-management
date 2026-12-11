import useSnackbar from "@hooks/useSnackbar";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import useForm from "@hooks/useForm";
import { diffNights, formatDateInput } from "@utils/format";
import dayjs from "dayjs";
import type { SearchBookingFilter } from "@constant/internal/SearchBookingFilter";
import type { SearchFilter } from "@constant/internal/SearchFilter";
import GuestRoomTypeService from "@services/guest/roomType.service";
import { useTranslation } from "react-i18next";

type FormBooking = SearchBookingFilter & SearchFilter;
const useSearch = () => {
  const { t } = useTranslation("client");
  const navigate = useNavigate();
  const { state } = useLocation() as {
    state?: Partial<SearchBookingFilter>;
  };

  const { alert, showError, closeSnackbar } = useSnackbar();
  const initialNights = state?.nights || 1;
  const today = new Date();
  const tomorrow = new Date();
  tomorrow.setDate(today.getDate() + Number(initialNights));

  const initForm: SearchBookingFilter = {
    startDate: state?.startDate || formatDateInput(today.toISOString()),
    endDate: state?.endDate || formatDateInput(tomorrow.toISOString()),
    capacity: Number(state?.capacity || 1),
  };

  const {
    form: formSearch,
    errors,
    onChangeField: onChangeFormSearch,
    onSubmit: onSubmitSearch,
  } = useForm<FormBooking>(initForm, undefined, (f) => {
    setFilters((p) => ({
      ...p,
      ...f,
    }));
  });

  const [filters, setFilters] = useState<SearchFilter>({
    page: 1,
    limit: 10,
    q: "",
    sortBy: "basePrice",
    sortOrder: "asc",
  });

  const enabled = useMemo(
    () =>
      Boolean(
        formSearch.startDate &&
        formSearch.endDate &&
        (formSearch.capacity || 1) >= 1,
      ),
    [formSearch.startDate, formSearch.endDate, formSearch.capacity],
  );

  const { data, isLoading, isFetching, isError, refetch } = useQuery({
    queryKey: ["rooms.search", filters],
    queryFn: async () => {
      return GuestRoomTypeService.getList({
        ...filters,
        ...formSearch,
      });
    },
    enabled,
  });
  const rooms = useMemo(() => data?.data ?? [], [data?.data]);
  const meta = data?.pagination;
  const loadingRooms = isLoading || isFetching;

  const hasAutoHandledRoomTypeRef = useRef(false);

  useEffect(() => {
    if (!state?.roomTypeId) return;
    if (hasAutoHandledRoomTypeRef.current) return;
    if (loadingRooms) return;
    if (!data) return;

    const findRoom = rooms?.find((room) => room.id == state.roomTypeId);

    hasAutoHandledRoomTypeRef.current = true;

    if (!findRoom || !findRoom.isAvailable) {
      showError(t("search.errors.roomTypeUnavailable"));
      return;
    }

    navigate(`/booking`, {
      state: {
        roomId: findRoom.id,
        startDate: formSearch.startDate,
        endDate: formSearch.endDate,
      },
    });
  }, [data, formSearch.endDate, formSearch.startDate, loadingRooms, navigate, rooms, showError, state?.roomTypeId, t]);

  const [editingSearch, setEditingSearch] = useState(false);
  const toggleEditSearch = () => setEditingSearch((v) => !v);
  const nights = diffNights(formSearch.startDate, formSearch.endDate);
  const stay = {
    start: dayjs(formSearch.startDate).format("DD/MM/YYYY"),
    end: dayjs(formSearch.endDate).format("DD/MM/YYYY"),
    nights,
    guests: formSearch.capacity || 1,
  };
  const resultTotal = data?.pagination?.total ?? rooms.length;
  const focusSearch = () => {
    setEditingSearch(true);
    requestAnimationFrame(() =>
      document.getElementById("modify-search")?.scrollIntoView({ behavior: "smooth", block: "center" }),
    );
  };

  const handleSort = (s: typeof filters.sortOrder) =>
    setFilters((p) => ({ ...p, sortOrder: s, page: 1 }));

  const handleRoomType = (value: string | undefined) =>
    setFilters((p) => ({ ...p, roomType: value, page: 1 }));

  const onBooking = (id: number) => {
    if (!formSearch.startDate || !formSearch.endDate) {
      showError(t("search.errors.datesRequired"));
      return;
    }
    navigate(`/booking`, {
      state: {
        roomId: id,
        startDate: formSearch.startDate,
        endDate: formSearch.endDate,
      },
    });
  };

  const onViewRoom = (roomTypeId: number) => {
    navigate(`/room-detail/${roomTypeId}`, {
      state: {
        startDate: formSearch.startDate,
        endDate: formSearch.endDate,
        capacity: formSearch.capacity,
      },
    });
  };

  return {
    formSearch,
    errors,
    onChangeFormSearch,
    onSubmitSearch,

    filters,

    rooms,
    loadingRooms,
    roomsError: isError,
    meta,
    retryRooms: refetch,
    handleSort,
    handleRoomType,
    setPage: (page: number) => setFilters((p) => ({ ...p, page })),
    setLimit: (limit: number) => setFilters((p) => ({ ...p, limit })),

    alert,
    closeSnackbar,

    onBooking,
    onViewRoom,

    stay,
    resultTotal,
    editingSearch,
    toggleEditSearch,
    focusSearch,
  };
};

export default useSearch;
