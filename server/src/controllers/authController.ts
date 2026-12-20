import type { Request, Response } from "express";
import { registerUser } from "../services/authService";

export async function register(
    req: Request,
    res: Response
): Promise<void> {

    const result = await registerUser(req.body);

    if(result.success) {
        res.status(201).json(result);
        return;
    }

    res.status(result.reason === "VALIDATION_ERROR" ? 400 : 409).json(result)
    return;
}