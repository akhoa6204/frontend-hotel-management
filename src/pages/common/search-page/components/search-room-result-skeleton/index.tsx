import { Box, Skeleton, Stack } from "@mui/material";
import { glaze } from "../../../../../clientTheme";

const SearchRoomResultSkeleton = () => (
  <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "200px minmax(0,1fr)", md: "260px minmax(0, 1fr)" }, gap: { xs: 2.5, sm: 3.5 }, p: { xs: 2, sm: 3 }, border: `1px solid ${glaze.line}`, borderRadius: "22px", bgcolor: glaze.card }}>
    <Skeleton variant="rectangular" animation="wave" sx={{ width: 1, aspectRatio: "4 / 5", borderRadius: "999px 999px 0 0", height: "auto" }} />
    <Stack spacing={1.5}>
      <Skeleton width={130} />
      <Skeleton height={44} width="60%" />
      <Skeleton width={150} />
      <Skeleton height={24} />
      <Skeleton height={24} width="82%" />
      <Stack direction="row" spacing={2}><Skeleton width={100} /><Skeleton width={110} /></Stack>
    </Stack>
  </Box>
);

export default SearchRoomResultSkeleton;
