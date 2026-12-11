import Pager from "@components/pager";
import { Box, Button, Stack } from "@mui/material";
import { PageTitle, StateNotice } from "@components/client-ui";
import { Link as RouterLink } from "react-router-dom";
import ReviewCardSkeleton from "./components/ReviewCardSkeleton";
import ReviewCard from "./components/review-card";
import useMyReview from "./useMyReview";
import { useTranslation } from "react-i18next";

const MyReviewPage = () => {
  const { t } = useTranslation("client");
  const {
    reviews,
    loading,
    error,
    retry,
    totalPages,
    page,
    onChangePage,
    onClickReviewCard,
  } = useMyReview();

  return (
    <Box sx={{ width: 1, pb: { xs: 4, md: 7 } }}>
      <PageTitle
        eyebrow={t("reviews.list.eyebrow")}
        title={t("reviews.list.title")}
        description={t("reviews.list.description")}
        sx={{ mb: { xs: 3, md: 4 } }}
      />

      {loading ? (
        <Stack spacing={{ xs: 2.5, md: 3 }} aria-label={t("reviews.aria.loadingList")}>
          {Array.from({ length: 3 }).map((_, index) => <ReviewCardSkeleton key={index} />)}
        </Stack>
      ) : error ? (
        <StateNotice
          tone="error"
          title={t("reviews.states.loadErrorTitle")}
          description={t("reviews.states.loadErrorDescription")}
          action={<Button variant="outlined" onClick={() => retry()}>{t("reviews.actions.retry")}</Button>}
        />
      ) : reviews.length === 0 ? (
        <StateNotice
          title={t("reviews.states.emptyTitle")}
          description={t("reviews.states.emptyDescription")}
          action={<Button component={RouterLink} to="/search" variant="contained">{t("reviews.actions.exploreRooms")}</Button>}
        />
      ) : (
        <>
          <Stack spacing={{ xs: 2.5, md: 3 }}>
            {reviews.map((review) => (
              <ReviewCard
                key={review.id}
                review={review}
                onView={() => onClickReviewCard(review.id, review.bookingId)}
              />
            ))}
          </Stack>

          {totalPages > 1 && (
            <Box sx={{ mt: 4, display: "flex", justifyContent: { xs: "center", sm: "flex-end" } }}>
              <Pager page={page} totalPages={totalPages} onChange={onChangePage} />
            </Box>
          )}
        </>
      )}
    </Box>
  );
};

export default MyReviewPage;
