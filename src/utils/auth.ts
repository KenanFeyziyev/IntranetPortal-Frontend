import type { UserRole } from "../types/auth";

export const getRoleFromToken = (token: string): UserRole | null => {
    try {
        const payloadBase64 = token.split(".")[1];
        const decodedPayload = atob(payloadBase64);
        const payload = JSON.parse(decodedPayload);

        return payload.role as UserRole;
    } catch (error) {
        return null;
    }
};