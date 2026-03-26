export type LoginRequest = {
    email: string;
    password: string;
};

export type AuthResponse = {
    token: string;
};

export type UserRole = "ROLE_ADMIN" | "ROLE_USER";

export type JwtPayload = {
    sub: string;
    role: UserRole;
    exp: number;
    iat: number;
};