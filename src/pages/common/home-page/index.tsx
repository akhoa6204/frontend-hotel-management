import { Box, Container } from "@mui/material";
import GlobalSnackbar from "@components/GlobalSnackbar";
import { TileBand } from "@components/client-ui";
import HeroSection from "./components/hero-section";
import RoomList from "./components/room-list";
import PropertyIntro from "./components/PropertyIntro";
import ServicesSection from "./components/services-section";
import DestinationSection from "./components/destination-section";
import BookingCta from "./components/booking-cta";
import { HomeContext } from "./HomeContext";
import useHome from "./useHome";

const HomePage = () => {
  const home = useHome();
  return (
    <HomeContext.Provider value={home}>
      <Box component="main" sx={{ bgcolor: "background.default", overflowX: "clip" }}>
        <HeroSection />
        <Container maxWidth="lg">
          <RoomList />
          <PropertyIntro />
          <DestinationSection />
        </Container>
        <TileBand height={14} tone="light" sx={{ opacity: 0.6 }} />
        <ServicesSection />
        <Container maxWidth="lg">
          <BookingCta />
        </Container>
        <GlobalSnackbar alert={home.alert} closeSnackbar={home.closeSnackbar} />
      </Box>
    </HomeContext.Provider>
  );
};
export default HomePage;
