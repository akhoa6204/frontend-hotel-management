import { Box } from "@mui/material";
import BookingCard from "./BookingCard";
import RoomAbout from "./RoomAbout";
import RoomHeading from "./RoomHeading";

const RoomDescription = () => (
  <Box component="section" sx={{ pt: { xs: 4.5, md: 6 }, pb: { xs: 5, md: 7 } }}>
    <RoomHeading />
    <Box sx={{ pt: { xs: 4, md: 6 }, display: "grid", gridTemplateColumns: { xs: "1fr", md: "minmax(0,1fr) 340px" }, gap: { xs: 5, md: 7 }, alignItems: "start" }}>
      <RoomAbout />
      <BookingCard />
    </Box>
  </Box>
);
export default RoomDescription;
