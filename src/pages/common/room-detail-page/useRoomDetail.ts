import GuestReviewService from "@services/guest/review.service";
import GuestRoomTypeService from "@services/guest/roomType.service";
import { useQuery } from "@tanstack/react-query";
import { buildDefaultSearchParams } from "@utils/dateRange";
import type { SearchBookingFilter } from "@constant/internal/SearchBookingFilter";
import { useEffect, useState } from "react";
import dayjs, { type Dayjs } from "dayjs";
import { useNavigate, useParams } from "react-router-dom";

const useRoomDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [reviewPage, setReviewPage] = useState(1);
  const reviewLimit = 6;

  useEffect(() => {
    if (!id) navigate("/");
  }, [id, navigate]);

  const {
    data: room,
    isLoading: loadingRoom,
    isFetching: fetchingRoom,
  } = useQuery({
    queryKey: ["room-detail", id],
    queryFn: async () => {
      return GuestRoomTypeService.getById(Number(id));
    },
    enabled: !!id,
  });

  const { data: relatedRoomsResponse, isLoading: loadingRelatedRooms } = useQuery({
    queryKey: ["related-room-types", id],
    queryFn: () => GuestRoomTypeService.getList({
      page: 1,
      limit: 4,
      ...buildDefaultSearchParams(),
    }),
    enabled: !!id,
  });

  const {
    data: reviewsResponse,
    isLoading: loadingReviews,
    isFetching: fetchingReviews,
  } = useQuery({
    queryKey: ["room-reviews", id, reviewPage, reviewLimit],
    queryFn: async () => {
      return GuestReviewService.getReviewsByRoomType({
        roomTypeId: Number(id),
        page: reviewPage,
        limit: reviewLimit,
      });
    },
    enabled: !!id,
  });

  const {
    data: reviewStats,
    isLoading: loadingStats,
    isFetching: fetchingStats,
  } = useQuery({
    queryKey: ["room-review-stats", id],
    queryFn: async () => {
      return GuestReviewService.getOverviewReviewsByRoomType(Number(id));
    },
    enabled: !!id,
  });

  const reviews = reviewsResponse?.data ?? [];
  const meta = reviewsResponse?.pagination;

  const totalPages = meta ? Math.ceil(meta.total / meta.limit) : 0;

  const handleChangePage = (page: number) => setReviewPage(page);

  const relatedRooms = (relatedRoomsResponse?.data ?? [])
    .filter((relatedRoom) => relatedRoom.id !== Number(id))
    .slice(0, 3);

  const today = dayjs().startOf("day");
  const [stayStart, setStayStart] = useState<Dayjs>(today);
  const [stayEnd, setStayEnd] = useState<Dayjs>(today.add(1, "day"));
  const [guests, setGuests] = useState(2);
  const maxGuests = room?.capacity ?? 1;
  const selectedGuests = Math.min(guests, maxGuests);
  const nightlyPrice = room ? Number(room.basePrice) - Number(room.discountAmount || 0) : 0;

  const onChangeStayStart = (date: Dayjs | null) => {
    if (!date) return;
    const nextStart = date.startOf("day");
    setStayStart(nextStart);
    if (!stayEnd.isAfter(nextStart)) setStayEnd(nextStart.add(1, "day"));
  };
  const onChangeStayEnd = (date: Dayjs | null) => date && setStayEnd(date.startOf("day"));

  const handleBookingRoom = (selection?: SearchBookingFilter) => {
    const dateRange = selection ?? buildDefaultSearchParams(room?.capacity);
    navigate("/search", {
      state: { ...dateRange, roomTypeId: Number(id) },
    });
  };

  const checkAvailability = () =>
    handleBookingRoom({
      startDate: stayStart.format("YYYY-MM-DD"),
      endDate: stayEnd.format("YYYY-MM-DD"),
      capacity: selectedGuests,
    });

  const handleRelatedRoomBooking = (roomTypeId: number, capacity: number) => {
    navigate("/search", {
      state: { ...buildDefaultSearchParams(capacity), roomTypeId },
    });
  };

  return {
    /** Data */
    room,
    reviews,
    reviewStats,
    reviewMeta: meta,
    totalReviewPages: totalPages,
    reviewPage,
    relatedRooms,

    loadingRoom,
    loadingReviews,
    loadingStats,
    loadingRelatedRooms,
    fetchingRoom,
    fetchingReviews,
    fetchingStats,

    handleChangePage,
    handleBookingRoom,
    handleRelatedRoomBooking,

    today,
    stayStart,
    stayEnd,
    selectedGuests,
    maxGuests,
    nightlyPrice,
    onChangeStayStart,
    onChangeStayEnd,
    onChangeGuests: setGuests,
    checkAvailability,
  };
};

export type RoomDetailState = ReturnType<typeof useRoomDetail>;
export default useRoomDetail;
