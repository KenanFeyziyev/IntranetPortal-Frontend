import api from "./axios";
import type {
    PositionCreateRequest,
    PositionResponse,
    PositionUpdateRequest,
} from "../types/position";

export const getAllPositions = async (): Promise<PositionResponse[]> => {
    const response = await api.get<PositionResponse[]>("/api/positions");
    return response.data;
};

export const getPositionById = async (id: number): Promise<PositionResponse> => {
    const response = await api.get<PositionResponse>(`/api/positions/${id}`);
    return response.data;
};

export const createPosition = async (data: PositionCreateRequest): Promise<number> => {
    const response = await api.post<number>("/api/positions", data);
    return response.data;
};

export const updatePosition = async (
    id: number,
    data: PositionUpdateRequest
): Promise<PositionResponse> => {
    const response = await api.put<PositionResponse>(`/api/positions/${id}`, data);
    return response.data;
};

export const deletePosition = async (id: number): Promise<void> => {
    await api.delete(`/api/positions/${id}`);
};