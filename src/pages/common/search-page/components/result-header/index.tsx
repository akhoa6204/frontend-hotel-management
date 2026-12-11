import { SegmentedControl } from "@components/client-ui";
import { Box, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";

interface Props {
  total: number;
  sort?: "asc" | "desc";
  onSortChange: (value: "asc" | "desc") => void;
}

const SearchResultsHeader = ({ total, sort = "asc", onSortChange }: Props) => {
  const { t } = useTranslation("client");

  return (
    <Box sx={{ display: "flex", flexDirection: { xs: "column", sm: "row" }, justifyContent: "space-between", alignItems: { xs: "stretch", sm: "flex-end" }, gap: 2, mb: { xs: 3, md: 4 } }}>
      <Box>
        <Typography id="search-results-heading" variant="h4" component="h2">
          {t("search.results.title")}
        </Typography>
        <Typography color="text.secondary" sx={{ mt: 0.5 }}>
          {t("search.results.count", { count: total })}
        </Typography>
      </Box>
      <SegmentedControl
        ariaLabel={t("search.sort.label")}
        value={sort}
        onChange={onSortChange}
        options={[
          { value: "asc", label: t("search.sort.priceAscending") },
          { value: "desc", label: t("search.sort.priceDescending") },
        ]}
        sx={{ width: { xs: "100%", sm: "auto" } }}
      />
    </Box>
  );
};

export default SearchResultsHeader;
