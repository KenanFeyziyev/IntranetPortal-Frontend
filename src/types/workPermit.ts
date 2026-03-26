export type WorkPermitResponse = {
    id: number;
    reason: string;
    startDate: string;
    endDate: string;
    isApproved: boolean;
    approvedDate: string | null;
    approvedBy: string | null;
    isDeleted: boolean;
    permitDate: string | null;
    permitDurationInMinutes: number | null;
    employeeId: number;
    employeeFirstName: string;
    employeeLastName: string;
};

export type WorkPermitCreateRequest = {
    reason: string;
    startDate: string;
    endDate: string;
    employeeId?: number;
};

export type WorkPermitUpdateRequest = {
    reason?: string;
    startDate?: string;
    endDate?: string;
    employeeId?: number;
};

export type WorkPermitApproveRequest = {
    approvedBy: string;
};

export type MonthlyDurationResponse = Record<string, string>;