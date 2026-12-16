import useAuth from "@hooks/useAuth";
import { useMemo } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { staffHomePath } from "@utils/roleUtils";

export const UnProtectedRoute = () => {
  const { user } = useAuth();
  return user ? <Navigate to="/" replace={true} /> : <Outlet />;
};

export default function PublicGate() {
  const { user, hasRole } = useAuth();

  const managerPath = useMemo(() => staffHomePath(user), [user]);

  if (user && !hasRole("USER")) {
    return <Navigate to={managerPath} replace />;
  }
  return <Outlet />;
}
