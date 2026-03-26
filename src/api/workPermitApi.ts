import api from "./axios";
import type {
    MonthlyDurationResponse,
    WorkPermitApproveRequest,
    WorkPermitCreateRequest,
    WorkPermitResponse,
    WorkPermitUpdateRequest,
} from "../types/workPermit";

export const getAllWorkPermits = async (): Promise<WorkPermitResponse[]> => {
    const response = await api.get<WorkPermitResponse[]>("/api/work-permits");
    return response.data;
};

export const getWorkPermitById = async (id: number): Promise<WorkPermitResponse> => {
    const response = await api.get<WorkPermitResponse>(`/api/work-permits/${id}`);
    return response.data;
};

export const createWorkPermit = async (
    data: WorkPermitCreateRequest
): Promise<number> => {
    const response = await api.post<number>("/api/work-permits", data);
    return response.data;
};

export const updateWorkPermit = async (
    id: number,
    data: WorkPermitUpdateRequest
): Promise<WorkPermitResponse> => {
    const response = await api.put<WorkPermitResponse>(`/api/work-permits/${id}`, data);
    return response.data;
};

export const deleteWorkPermit = async (id: number): Promise<void> => {
    await api.delete(`/api/work-permits/${id}`);
};

export const approveWorkPermit = async (
    id: number,
    data: WorkPermitApproveRequest
): Promise<WorkPermitResponse> => {
    const response = await api.patch<WorkPermitResponse>(
        `/api/work-permits/${id}/approve`,
        data
    );
    return response.data;
};

export const getMonthlyDuration = async (): Promise<MonthlyDurationResponse> => {
    const response = await api.get<MonthlyDurationResponse>(
        "/api/work-permits/monthly-duration"
    );
    return response.data;
};

export const createWorkPermitForCurrentUser = async (
    data: WorkPermitCreateRequest
): Promise<number> => {
    const response = await api.post<number>("/api/work-permits/me", data);
    return response.data;
};

export const getMyWorkPermits = async (): Promise<WorkPermitResponse[]> => {
    const response = await api.get<WorkPermitResponse[]>("/api/work-permits/my");
    return response.data;
};