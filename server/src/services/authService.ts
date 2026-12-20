import { validateRegistrationInput } from "../validators/registerValidator";
import type { ValidationErrors } from "../validators/registerValidator";
import { hashPassword } from "../utils/password";
import { createUser } from "../repositories/userRepository";
import type { PublicUser } from "../types/User";

type RegistrationResult = | {
    success : true,
    data : PublicUser
} | {
    success : false,
    reason : "VALIDATION_ERROR",
    errors : ValidationErrors
} | {
    success : false,
    reason: "DUPLICATE_EMAIL",
    message : string
};

export async function registerUser(
    input: unknown
): Promise<RegistrationResult> {

    const validationResult = validateRegistrationInput(input);
    if(!validationResult.success) {
        return {
            success : false,
            reason : "VALIDATION_ERROR",
            errors : validationResult.errors
        }
    }

    const hashedPassword = await hashPassword(validationResult.data.password);

    try {
        const user = await createUser({
            email : validationResult.data.email,
            displayName : validationResult.data.displayName,
            passwordHash : hashedPassword
        });

        return {
            success : true,
            data : user
        };

    } catch(error) {
        if (
                typeof error === "object" &&
                error !== null &&
                "code" in error &&
                "constraint" in error &&
                error.code === "23505" &&
                error.constraint === "users_email_lower_idx"
            ) {
                return {
                    success: false,
                    reason: "DUPLICATE_EMAIL",
                    message: "An account with this email already exists"
                };
            }

            throw error;
    
    }
    
}