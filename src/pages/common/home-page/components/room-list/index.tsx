import { PageTitle, SegmentedControl, StateNotice } from "@components/client-ui";
import { Box, Button, Skeleton } from "@mui/material";
import { motion, useReducedMotion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { glaze } from "../../../../../clientTheme";
import { fadeUp, revealViewport } from "../../motion";
import { useHomeContext } from "../../HomeContext";
import { guestFilters } from "../../useHome";
import FeaturedRoom from "./components/FeaturedRoom";
import RoomIndexList from "./components/RoomIndexList";

const MotionBox = motion(Box);

/** Room types as a featured arch plus a numbered index, filtered by number of guests. */
const RoomList = () => {
  const { t } = useTranslation("client");
  const reducedMotion = useReducedMotion();
  const { loading, filteredRooms, guestFilter, onChangeGuestFilter, onClickSeeAll } = useHomeContext();

  return (
    <Box component="section" id="rooms" sx={{ py: { xs: 9, md: 14 }, scrollMarginTop: 90 }}>
      <MotionBox variants={fadeUp(reducedMotion)} initial="hidden" whileInView="visible" viewport={revealViewport}>
        <PageTitle
          component="h2"
          eyebrow={t("home.rooms.eyebrow")}
          title={t("home.rooms.titleLead")}
          emphasis={t("home.rooms.titleEmphasis")}
          action={
            <SegmentedControl
              ariaLabel={t("home.rooms.filterLabel")}
              value={guestFilter}
              onChange={onChangeGuestFilter}
              options={guestFilters.map((f) => ({ value: f, label: t(`home.rooms.filters.${f}`) }))}
              sx={{ width: { xs: "100%", md: "auto" }, "& .MuiButtonBase-root": { px: { xs: 1, sm: 2 }, fontSize: { xs: 13, sm: 14 } } }}
            />
          }
        />
      </MotionBox>

      <Box sx={{ mt: { xs: 4, md: 5 }, display: "grid", gridTemplateColumns: { xs: "1fr", md: "330px minmax(0,1fr)" }, gap: { xs: 5, md: 4.5 }, alignItems: "start" }}>
        {loading ? (
          <>
            <Skeleton variant="rectangular" sx={{ height: 420, borderRadius: "999px 999px 0 0" }} />
            <Box>{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} height={76} />)}</Box>
          </>
        ) : filteredRooms.length === 0 ? (
          <StateNotice title={t("home.rooms.empty")} sx={{ gridColumn: "1 / -1" }} />
        ) : (
          <>
            <FeaturedRoom />
            <Box>
              <RoomIndexList />
              <Button variant="text" onClick={onClickSeeAll} sx={{ mt: 2, px: 0, borderRadius: 0, borderBottom: `1px solid ${glaze.cobalt}` }}>
                {t("home.rooms.viewAll")} →
              </Button>
            </Box>
          </>
        )}
      </Box>
    </Box>
  );
};
export default RoomList;
