import { NoBookingImg } from "@assets/images";
import { StateNotice } from "@components/client-ui";
import { Button } from "@mui/material";
import { useNavigate } from "react-router-dom";
import type { BookingTab } from "../../useMyBooking";
import { useTranslation } from "react-i18next";

const NoBooking = ({ step }: { step: BookingTab }) => {
  const navigate = useNavigate();
  const { t } = useTranslation("client");
  return (
    <StateNotice
      image={NoBookingImg}
      title={t(`myBookings.empty.${step}.title`)}
      description={t(`myBookings.empty.${step}.description`)}
      action={step === "upcoming" ? <Button variant="contained" onClick={() => navigate("/search")}>{t("myBookings.actions.exploreRooms")}</Button> : undefined}
    />
  );
};

export default NoBooking;
