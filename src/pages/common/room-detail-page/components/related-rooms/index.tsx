import { HospitalityRoomCard } from "@components";
import type { RoomTypeResponse } from "@constant/response/RoomTypeResponse";
import { Box, Grid, Skeleton } from "@mui/material";
import { useTranslation } from "react-i18next";
import { PageTitle } from "@components/client-ui";

interface Props { rooms: RoomTypeResponse[]; loading: boolean; onBooking: (room: RoomTypeResponse) => void; }

const RelatedRooms = ({ rooms, loading, onBooking }: Props) => {
  const { t } = useTranslation("client");
  if (!loading && !rooms.length) return null;
  return <Box component="section" aria-labelledby="related-rooms-heading" sx={{ py: { xs: 7, md: 10 }, borderTop: "1px solid", borderColor: "divider" }}>
    <Box id="related-rooms-heading" sx={{ mb: 4.5 }}><PageTitle component="h2" eyebrow={t("roomDetail.relatedRooms.eyebrow")} title={t("roomDetail.relatedRooms.title")} /></Box>
    <Grid container spacing={{ xs: 2, sm: 3 }} sx={{ flexWrap: { xs: "nowrap", sm: "wrap" }, overflowX: { xs: "auto", sm: "visible" }, scrollSnapType: "x mandatory", pb: { xs: 1, sm: 0 } }}>{loading ? Array.from({ length: 3 }).map((_, index) => <Grid size={{ xs: 12, sm: 6, md: 4 }} key={index}><Skeleton variant="rectangular" height={360} sx={{ borderRadius: "999px 999px 0 0" }} /><Skeleton height={42} /><Skeleton width="65%" /></Grid>) : rooms.map((room) => <Grid size={{ xs: 12, sm: 6, md: 4 }} key={room.id} sx={{ width: { xs: "78%" }, flexShrink: 0, scrollSnapAlign: "start" }}><HospitalityRoomCard room={room} onBooking={onBooking} translationPrefix="roomDetail.relatedRoomCard" /></Grid>)}</Grid>
  </Box>;
};
export default RelatedRooms;
