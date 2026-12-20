import { RegisterUserInput } from "../types/User";

export type ValidationErrors = Partial<Record<keyof RegisterUserInput | "body", string>>;

type RegistrationValidationResult = | {
    success: true,
    data: RegisterUserInput
} | {
    success: false,
    errors: ValidationErrors
};

const MIN_PASSWORD_LENGTH = 15;
const MAX_PASSWORD_LENGTH = 128;
 

export function validateRegistrationInput (input: unknown): RegistrationValidationResult {

    if(typeof input !== "object" || input === null || Array.isArray(input)) {
        return {
            success : false,
            errors : {
                body: "Invalid request body"
            }
        }
    }

    const errors: ValidationErrors = {};

    const email = "email" in input ? input.email : undefined;
    const displayName = "displayName" in input ? input.displayName : undefined;
    const password = "password" in input ? input.password : undefined;
    
    let normalizedEmail = "";

    if(typeof email !== "string") {
        errors.email = "Email is required";
    } else {
        normalizedEmail = email.trim().toLowerCase();

        if(normalizedEmail.length > 254) {
            errors.email = "Email length is too long";
        } else if(!/^[^\s@\u0000]+@[^\s@\u0000]+\.[^\s@\u0000]+$/.test(normalizedEmail)) {
            errors.email = "Invalid email address";
        }
    }

    let normalizedDisplayName = "";

    if(typeof displayName !== "string") {
        errors.displayName = "Display name is required";
    } else {
        normalizedDisplayName = displayName.trim();
        if([...normalizedDisplayName].length > 100) {
            errors.displayName = "Display Name length is too long";
        } else if(normalizedDisplayName === "") {
            errors.displayName = "Display Name cannot be empty";
        } else if (normalizedDisplayName.includes("\u0000")) {
            errors.displayName = "Display name contains invalid characters";
        }
    }

    
    if(typeof password !== "string") {
        errors.password = "Password is required";
    } else {
        const passwordLength = [...password].length;
        if(passwordLength < MIN_PASSWORD_LENGTH) {
            errors.password = `Password length needs to be atleast ${MIN_PASSWORD_LENGTH} characters`;
        } else if (passwordLength > MAX_PASSWORD_LENGTH) {
            errors.password = `Password length cannot be more than ${MAX_PASSWORD_LENGTH} characters`;
        }
    }

    if(Object.keys(errors).length > 0 || typeof password !== "string") {
        return {
            success : false,
            errors
        }
    }

    return {
        success : true,
        data : {
            email: normalizedEmail,
            password : password,
            displayName: normalizedDisplayName,

        }
    }

}