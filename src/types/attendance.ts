import type { EmployeeResponse } from "./employee";

export type AttendanceResponse = {
    id: number;
    actionDate: string;
    employeeId: number;
    employeeFirstName: string;
    employeeLastName: string;
};

export type AttendanceCreateRequest = {
    actionDate: string;
    employeeId: number;
};

export type AttendanceUpdateRequest = {
    actionDate?: string;
    employeeId?: number;
};

export type AttendanceCheckInRequest = {
    cardCode: string;
};

export type LateEmployeeResponse = EmployeeResponse;