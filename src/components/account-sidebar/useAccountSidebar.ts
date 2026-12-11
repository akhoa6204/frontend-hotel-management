import { useLocation, useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "@hooks/useRedux";
import { logout } from "@store/slice/account.slice";

export const accountLinks = [
  { labelKey: "accountNavigation.profile", shortKey: "accountNavigation.short.profile", to: "/account/profile" },
  { labelKey: "accountNavigation.bookings", shortKey: "accountNavigation.short.bookings", to: "/account/bookings" },
  { labelKey: "accountNavigation.reviews", shortKey: "accountNavigation.short.reviews", to: "/account/reviews" },
] as const;

/** Account navigation state: current section, user and sign-out. */
const useAccountSidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.account.user);

  const activePath = accountLinks.find((l) => location.pathname.startsWith(l.to))?.to ?? accountLinks[0].to;

  const goTo = (to: string) => navigate(to);
  const logOut = () => {
    localStorage.removeItem("accessToken");
    dispatch(logout());
    navigate("/login", { replace: true });
  };

  return { user, activePath, goTo, logOut };
};

export default useAccountSidebar;
