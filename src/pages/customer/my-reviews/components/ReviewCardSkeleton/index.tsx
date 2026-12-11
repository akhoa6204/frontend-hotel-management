import { Box, Skeleton, Stack } from "@mui/material";
import { glaze } from "../../../../../clientTheme";

const ReviewCardSkeleton = () => (
  <Box sx={{ display: "grid", gridTemplateColumns: { xs: "88px minmax(0,1fr)", sm: "130px minmax(0,1fr)" }, gap: { xs: 2, sm: 3 }, p: { xs: 2, sm: 2.5 }, border: `1px solid ${glaze.line}`, borderRadius: "22px", bgcolor: glaze.card }}>
    <Skeleton variant="rectangular" animation="wave" sx={{ width: 1, height: "auto", aspectRatio: "4 / 5", borderRadius: "999px 999px 0 0" }} />
    <Stack spacing={1}>
      <Skeleton width={120} height={24} />
      <Skeleton width="48%" height={34} />
      <Skeleton width="68%" height={22} />
      <Skeleton width="92%" height={22} />
    </Stack>
  </Box>
);

export default ReviewCardSkeleton;
