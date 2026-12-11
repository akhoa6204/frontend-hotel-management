import { ButtonBase, Box, Typography } from "@mui/material";
import { fmtVND } from "@utils/format";
import { useTranslation } from "react-i18next";
import { glaze, serif } from "../../../../../../clientTheme";
import { useHomeContext } from "../../../HomeContext";
import { roman } from "./roman";

/** Numbered list of room types. Picking one shows it in the featured arch. */
const RoomIndexList = () => {
  const { t } = useTranslation("client");
  const { filteredRooms, selectedRoom, guestFilter, onSelectRoom } = useHomeContext();

  return (
    <Box>
      <Typography aria-live="polite" sx={{ mb: 0.75, fontSize: 12.5, letterSpacing: ".14em", fontWeight: 600, color: "text.secondary", textTransform: "uppercase" }}>
        {guestFilter === "all"
          ? t("home.rooms.countAll", { count: filteredRooms.length })
          : t("home.rooms.countMatch", { count: filteredRooms.length })}
      </Typography>
      <Box component="ol" sx={{ listStyle: "none", m: 0, p: 0, borderTop: `1px solid ${glaze.cobalt}` }}>
        {filteredRooms.map((r, i) => {
          const on = r.id === selectedRoom?.id;
          const price = Number(r.basePrice) - Number(r.discountAmount || 0);
          return (
            <Box component="li" key={r.id} sx={{ borderBottom: `1px solid ${glaze.line}` }}>
              <ButtonBase
                aria-pressed={on}
                onClick={() => onSelectRoom(r.id)}
                sx={{
                  width: "100%",
                  minHeight: 76,
                  py: 1.5,
                  pr: 2,
                  pl: 1.75,
                  borderLeft: `3px solid ${on ? glaze.cobalt : "transparent"}`,
                  bgcolor: on ? glaze.card : "transparent",
                  display: "grid",
                  gridTemplateColumns: "44px minmax(0,1fr) auto",
                  alignItems: "center",
                  gap: 1,
                  textAlign: "left",
                  "&:hover": { bgcolor: glaze.card },
                }}
              >
                <Box component="span" sx={{ fontFamily: serif, fontStyle: "italic", fontSize: 17, color: glaze.cobalt }}>{roman(i)}</Box>
                <Box component="span" sx={{ minWidth: 0 }}>
                  <Box component="span" sx={{ display: "block", fontFamily: serif, fontSize: { xs: 20, md: 23 }, lineHeight: 1.15 }}>{r.name}</Box>
                  <Box component="span" sx={{ display: "block", mt: 0.25, fontSize: 13, color: "text.secondary" }}>
                    {t("home.rooms.roomMeta", { count: r.capacity, price: `${fmtVND(price)} ₫` })}
                  </Box>
                </Box>
                <Box
                  component="span"
                  aria-hidden
                  sx={{
                    width: 36,
                    height: 36,
                    borderRadius: "50%",
                    border: `1px solid ${on ? glaze.cobalt : glaze.line}`,
                    bgcolor: on ? glaze.cobalt : "transparent",
                    color: on ? glaze.bg : glaze.cobalt,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 15,
                  }}
                >
                  →
                </Box>
              </ButtonBase>
            </Box>
          );
        })}
      </Box>
    </Box>
  );
};

export default RoomIndexList;
