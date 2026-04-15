import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useEduflow } from "@/context/EduflowContext";

export function ProtectedRoute() {
  const { user } = useEduflow();
  const location = useLocation();

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return <Outlet />;
}
