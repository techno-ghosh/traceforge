interface ParsedApiError {
    message: string;
    errors: Record<string, string>;
}

export function parseApiError(
    body: unknown,
    fallback: string
): ParsedApiError {

    const result: ParsedApiError = {
        message: fallback,
        errors: {}
    };

    if (typeof body !== "object" || body === null) {
        return result;
    }

    if ("message" in body && typeof body.message === "string") {
        result.message = body.message;
    }

    if (
        "errors" in body &&
        typeof body.errors === "object" &&
        body.errors !== null &&
        !Array.isArray(body.errors)
    ) {
        result.errors = Object.fromEntries(
            Object.entries(body.errors).filter(
                ([, value]) => typeof value === "string"
            )
        );
    }

    return result;
}