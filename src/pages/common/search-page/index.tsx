import { MatchNotFound } from "@assets/images";
import GlobalSnackbar from "@components/GlobalSnackbar";
import { SearchBar } from "@components";
import { PageTitle, StateNotice, TileBand } from "@components/client-ui";
import { Box, Button, Container, Stack } from "@mui/material";
import { useTranslation } from "react-i18next";
import SearchResultsHeader from "./components/result-header";
import SearchRoomResult from "./components/search-room-result";
import SearchRoomResultSkeleton from "./components/search-room-result-skeleton";
import StaySummary from "./components/stay-summary";
import useSearch from "./useSearch";

const SearchPage = () => {
  const { t } = useTranslation("client");
  const {
    formSearch,
    onChangeFormSearch,
    onSubmitSearch,
    onBooking,
    onViewRoom,
    rooms,
    loadingRooms,
    roomsError,
    retryRooms,
    handleSort,
    alert,
    closeSnackbar,
    filters,
    stay,
    resultTotal,
    editingSearch,
    toggleEditSearch,
    focusSearch,
  } = useSearch();

  return (
    <Box component="main" sx={{ bgcolor: "background.default", minHeight: "70vh" }}>
      <Container maxWidth="lg" sx={{ pt: { xs: 4, md: 7 }, pb: { xs: 3, md: 4 } }}>
        <PageTitle
          eyebrow={t("search.hero.eyebrow")}
          title={t("search.hero.titleLead")}
          emphasis={t("search.hero.titleEmphasis")}
          description={t("search.hero.description")}
        />
      </Container>
      <TileBand height={12} />

      <Container maxWidth="lg" sx={{ pb: { xs: 8, md: 12 } }}>
        <Box sx={{ pt: { xs: 3, md: 5 }, pb: { xs: 3.5, md: 5.5 } }}>
          <StaySummary stay={stay} editing={editingSearch} onToggle={toggleEditSearch} />
          <Box id="modify-search" sx={{ display: { xs: editingSearch ? "block" : "none", md: "block" }, mt: { xs: 1.5, md: 0 }, scrollMarginTop: 100 }}>
            <SearchBar form={formSearch} onChange={onChangeFormSearch} onSubmit={onSubmitSearch} translationPrefix="search.searchForm" />
          </Box>
        </Box>

        <Box component="section" aria-labelledby="search-results-heading">
          <SearchResultsHeader total={resultTotal} sort={filters.sortOrder} onSortChange={handleSort} />

          {loadingRooms ? (
            <Stack spacing={{ xs: 2.5, md: 3 }} aria-label={t("search.states.loading")}>
              {Array.from({ length: 3 }).map((_, index) => <SearchRoomResultSkeleton key={index} />)}
            </Stack>
          ) : roomsError ? (
            <StateNotice
              tone="error"
              title={t("search.states.errorTitle")}
              description={t("search.states.errorDescription")}
              action={<Button variant="contained" onClick={() => retryRooms()}>{t("search.actions.retry")}</Button>}
            />
          ) : rooms.length ? (
            <Stack spacing={{ xs: 2.5, md: 3 }}>
              {rooms.map((room) => <SearchRoomResult key={room.id} room={room} onViewRoom={onViewRoom} onBooking={onBooking} />)}
            </Stack>
          ) : (
            <StateNotice
              image={MatchNotFound}
              title={t("search.states.noResultsTitle")}
              description={t("search.states.noResultsDescription")}
              action={<Button variant="contained" onClick={focusSearch}>{t("search.actions.modifySearch")}</Button>}
            />
          )}
        </Box>
      </Container>

      <GlobalSnackbar alert={alert} closeSnackbar={closeSnackbar} />
    </Box>
  );
};

export default SearchPage;
