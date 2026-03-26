import api from "./axios";

export type DashboardSummaryResponse = {
    employeeCount: number;
    departmentCount: number;
    todayLateCount: number;
    pendingWorkPermitCount: number;
};

export const getDashboardSummary = async (): Promise<DashboardSummaryResponse> => {
    const response = await api.get<DashboardSummaryResponse>("/api/dashboard/summary");
    return response.data;
};