import api from "./axios";
import type {
    DepartmentCreateRequest,
    DepartmentResponse,
    DepartmentUpdateRequest,
} from "../types/department";

export const getAllDepartments = async (): Promise<DepartmentResponse[]> => {
    const response = await api.get<DepartmentResponse[]>("/api/departments");
    return response.data;
};

export const getDepartmentById = async (id: number): Promise<DepartmentResponse> => {
    const response = await api.get<DepartmentResponse>(`/api/departments/${id}`);
    return response.data;
};

export const createDepartment = async (data: DepartmentCreateRequest): Promise<number> => {
    const response = await api.post<number>("/api/departments", data);
    return response.data;
};

export const updateDepartment = async (
    id: number,
    data: DepartmentUpdateRequest
): Promise<DepartmentResponse> => {
    const response = await api.put<DepartmentResponse>(`/api/departments/${id}`, data);
    return response.data;
};

export const deleteDepartment = async (id: number): Promise<void> => {
    await api.delete(`/api/departments/${id}`);
};