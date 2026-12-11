import { GlobalSnackbar } from "@components";
import ArrowBackRounded from "@mui/icons-material/ArrowBackRounded";
import { Box, Button, CircularProgress, Skeleton } from "@mui/material";
import { PageTitle, StateNotice, StickyActionBar } from "@components/client-ui";
import ReviewCommentSection from "./components/ReviewCommentSection";
import ReviewDetailSection from "./components/ReviewDetailSection";
import ReviewOverallSection from "./components/ReviewOverallSection";
import ReviewStayOverview from "./components/ReviewStayOverview";
import useReviewDetail from "./useReviewDetail";
import { useTranslation } from "react-i18next";

const ReviewDetailSkeleton = () => {
  const { t } = useTranslation("client");
  return <Box aria-label={t("reviews.aria.loadingDetail")} sx={{ maxWidth: 960, pb: 6 }}>
    <Skeleton width={150} height={38} />
    <Skeleton width="52%" height={58} sx={{ mt: 1 }} />
    <Skeleton width="70%" height={28} />
    <Skeleton variant="rounded" height={250} sx={{ mt: 3.5 }} />
    <Skeleton width="45%" height={45} sx={{ mt: 4 }} />
    <Skeleton width={240} height={50} sx={{ mt: 1.5 }} />
    <Skeleton variant="rounded" height={150} sx={{ mt: 4 }} />
  </Box>;
};

const ReviewDetailPage = () => {
  const { t } = useTranslation("client");
  const {
    mode,
    review,
    booking,
    form,
    errors,
    handleRatingChange,
    handleCommentChange,
    handleSubmit,
    isLoading,
    isError,
    isSubmitting,
    onBack,
    onCancel,
    alert,
    closeSnackbar,
  } = useReviewDetail();

  if (isLoading) return <ReviewDetailSkeleton />;

  if (isError || !form || !booking) {
    return (
      <StateNotice
        tone="error"
        title={t(mode === "create" ? "reviews.states.stayLoadError" : "reviews.states.reviewNotFound")}
        description={t("reviews.states.unavailableDescription")}
        action={<Button variant="outlined" onClick={onBack} startIcon={<ArrowBackRounded />}>{t("reviews.actions.myReviews")}</Button>}
      />
    );
  }

  const canEdit = mode === "create";

  return (
    <Box sx={{ width: 1, pb: { xs: 5, md: 7 } }}>
      <Button onClick={onBack} startIcon={<ArrowBackRounded />} variant="text" sx={{ px: 0, mb: { xs: 1.5, md: 2.5 } }}>
        {t("reviews.actions.myReviews")}
      </Button>

      <PageTitle
        eyebrow={t("reviews.detail.eyebrow")}
        title={t(canEdit ? "reviews.detail.createTitle" : "reviews.detail.viewTitle")}
        description={canEdit ? t("reviews.detail.createDescription") : t("reviews.detail.viewDescription")}
        sx={{ mb: { xs: 3, md: 4 } }}
      />

      <ReviewStayOverview booking={booking} />

      <Box sx={{ width: 1 }}>
        <ReviewOverallSection
          overall={form.overall}
          canEdit={canEdit}
          error={errors.overall}
          onChange={(value) => handleRatingChange("overall", value)}
        />
        <ReviewDetailSection
          values={form}
          canEdit={canEdit}
          errors={errors}
          onChangeField={handleRatingChange}
        />
        <ReviewCommentSection
          comment={form.comment}
          canEdit={canEdit}
          reviewDate={review?.createdAt}
          onChange={handleCommentChange}
          onCancel={onCancel}
          onSubmit={handleSubmit}
          submitting={isSubmitting}
        />
      </Box>

      {canEdit && (
        <StickyActionBar>
          <Button variant="text" onClick={onCancel} disabled={isSubmitting}>{t("reviews.actions.cancel")}</Button>
          <Button variant="contained" onClick={handleSubmit} disabled={isSubmitting} startIcon={isSubmitting ? <CircularProgress size={17} color="inherit" /> : undefined} sx={{ flex: 1 }}>
            {isSubmitting ? t("reviews.actions.submitting") : t("reviews.actions.submit")}
          </Button>
        </StickyActionBar>
      )}

      <GlobalSnackbar alert={alert} closeSnackbar={closeSnackbar} />
    </Box>
  );
};

export default ReviewDetailPage;
