import { BrowserRouter, Route, Routes } from "react-router-dom";
import LoginPage from "../pages/auth/LoginPage";
import DashboardPage from "../pages/dashboard/DashboardPage";
import ProtectedRoute from "./ProtectedRoute";
import DashboardLayout from "../layouts/DashboardLayout";
import EmployeeListPage from "../pages/employees/EmployeeListPage";
import DepartmentListPage from "../pages/departments/DepartmentListPage";
import PositionListPage from "../pages/positions/PositionListPage";
import AttendanceListPage from "../pages/attendances/AttendanceListPage";
import WorkPermitListPage from "../pages/workPermits/WorkPermitListPage";

const AppRoutes = () => {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<LoginPage />} />

                <Route element={<ProtectedRoute />}>
                    <Route element={<DashboardLayout />}>
                        <Route path="/dashboard" element={<DashboardPage />} />
                        <Route path="/employees" element={<EmployeeListPage />} />
                        <Route path="/departments" element={<DepartmentListPage />} />
                        <Route path="/positions" element={<PositionListPage />} />
                        <Route path="/attendances" element={<AttendanceListPage />} />
                        <Route path="/work-permits" element={<WorkPermitListPage />} />
                    </Route>
                </Route>
            </Routes>
        </BrowserRouter>
    );
};

export default AppRoutes;