import api from "./axios";
import type {
    AttendanceCheckInRequest,
    AttendanceCreateRequest,
    AttendanceResponse,
    AttendanceUpdateRequest,
    LateEmployeeResponse,
} from "../types/attendance";

export const getAllAttendances = async (): Promise<AttendanceResponse[]> => {
    const response = await api.get<AttendanceResponse[]>("/api/attendances");
    return response.data;
};

export const getAttendanceById = async (id: number): Promise<AttendanceResponse> => {
    const response = await api.get<AttendanceResponse>(`/api/attendances/${id}`);
    return response.data;
};

export const createAttendance = async (data: AttendanceCreateRequest): Promise<number> => {
    const response = await api.post<number>("/api/attendances", data);
    return response.data;
};

export const updateAttendance = async (
    id: number,
    data: AttendanceUpdateRequest
): Promise<AttendanceResponse> => {
    const response = await api.put<AttendanceResponse>(`/api/attendances/${id}`, data);
    return response.data;
};

export const deleteAttendance = async (id: number): Promise<void> => {
    await api.delete(`/api/attendances/${id}`);
};

export const checkInAttendance = async (
    data: AttendanceCheckInRequest
): Promise<AttendanceResponse> => {
    const response = await api.post<AttendanceResponse>("/api/attendances/check-in", data);
    return response.data;
};

export const getLateEmployees = async (
    date: string
): Promise<LateEmployeeResponse[]> => {
    const response = await api.get<LateEmployeeResponse[]>(
        `/api/attendances/late?date=${date}`
    );
    return response.data;
};

export const checkInCurrentUser = async (): Promise<AttendanceResponse> => {
    const response = await api.post<AttendanceResponse>("/api/attendances/check-in/me");
    return response.data;
};