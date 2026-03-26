export type Role = "ROLE_ADMIN" | "ROLE_USER";

export type EmployeeResponse = {
    id: number;
    firstName: string;
    lastName: string;
    patronymic: string | null;
    birthDate: string | null;
    email: string;
    phoneNumber: string | null;
    address: string | null;
    isActive: boolean | null;
    cardCode: string | null;
    departmentId: number | null;
    departmentName: string | null;
    positionId: number | null;
    positionName: string | null;
    role: Role;
};

export type EmployeeCreateRequest = {
    firstName: string;
    lastName: string;
    patronymic: string;
    birthDate: string;
    email: string;
    phoneNumber: string;
    address: string;
    password: string;
    cardCode: string;
    departmentId: number;
    positionId: number;
    role: Role;
    isActive: boolean;
};

export type EmployeeUpdateRequest = {
    firstName?: string;
    lastName?: string;
    patronymic?: string;
    birthDate?: string;
    email?: string;
    phoneNumber?: string;
    address?: string;
    password?: string;
    cardCode?: string;
    departmentId?: number;
    positionId?: number;
    role?: Role;
    isActive?: boolean;
};

export type NetSalaryResponse = number;

export type BirthdayResponse = {
    employeeId: number;
    fullName: string;
    birthDate: string;
    age: number;
    ageCategory: "QIZIL_YUBILEY" | "GUMUS_YUBILEY" | "ADI_YAS";
    message: string;
};