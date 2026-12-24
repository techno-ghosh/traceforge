import type {
    Request,
    Response,
    NextFunction
} from "express";

export function errorHandler(
    error: unknown,
    req: Request,
    res: Response,
    next: NextFunction
): void {

    if (res.headersSent) {
        next(error);
        return;
    }

    if (typeof error === "object" && error !== null && "type" in error) {

        if (error.type === "entity.parse.failed") {
            res.status(400).json({
                success: false,
                message: "Invalid JSON request body",
                errors: {}
            });
            return;
        }

        if (error.type === "entity.too.large") {
            res.status(413).json({
                success: false,
                message: "Request body is too large",
                errors: {}
            });
            return;
        }
    }

    console.error("Unexpected server error");

    res.status(500).json({
        success: false,
        message: "Internal server error",
        errors: {}
    });
}