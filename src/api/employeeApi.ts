import api from "./axios";
import type {
    BirthdayResponse,
    EmployeeCreateRequest,
    EmployeeResponse,
    EmployeeUpdateRequest,
    NetSalaryResponse,
} from "../types/employee";

export const getAllEmployees = async (): Promise<EmployeeResponse[]> => {
    const response = await api.get<EmployeeResponse[]>("/api/employees");
    return response.data;
};

export const getEmployeeById = async (id: number): Promise<EmployeeResponse> => {
    const response = await api.get<EmployeeResponse>(`/api/employees/${id}`);
    return response.data;
};

export const createEmployee = async (data: EmployeeCreateRequest): Promise<number> => {
    const response = await api.post<number>("/api/employees", data);
    return response.data;
};

export const updateEmployee = async (
    id: number,
    data: EmployeeUpdateRequest
): Promise<EmployeeResponse> => {
    const response = await api.put<EmployeeResponse>(`/api/employees/${id}`, data);
    return response.data;
};

export const deleteEmployee = async (id: number): Promise<void> => {
    await api.delete(`/api/employees/${id}`);
};

export const getNetSalary = async (grossSalary: number): Promise<NetSalaryResponse> => {
    const response = await api.get<NetSalaryResponse>(
        `/api/employees/net-salary?grossSalary=${grossSalary}`
    );
    return response.data;
};

export const getBirthdaysThisMonth = async (): Promise<BirthdayResponse[]> => {
    const response = await api.get<BirthdayResponse[]>("/api/employees/birthdays/this-month");
    return response.data;
};

export const getCurrentEmployee = async (): Promise<EmployeeResponse> => {
    const response = await api.get<EmployeeResponse>("/api/employees/me");
    return response.data;
};