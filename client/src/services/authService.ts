import { apiPost } from "./api";
import type { RegisterUser, RegisterResponse } from "../types/User";

export function registerUser(data: RegisterUser): Promise<RegisterResponse> {
    return apiPost<RegisterResponse>("/api/auth/register", data, false);
}