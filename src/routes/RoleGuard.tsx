import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

type RoleGuardProps = {
    allowedRoles: Array<"ROLE_ADMIN" | "ROLE_USER">;
};

const RoleGuard = ({ allowedRoles }: RoleGuardProps) => {
    const { role } = useAuth();

    if (!role || !allowedRoles.includes(role)) {
        return <Navigate to="/dashboard" replace />;
    }

    return <Outlet />;
};

export default RoleGuard;