import { describe, it, expect  } from "vitest";
import { validateRegistrationInput } from "../../validators/registerValidator";

describe("validateRegistrationInput", ()=> {
    const validInput = {
        email : "test@example.com",
        password: "My secure password",
        displayName: "Test User"
    };

    it("Should expect valid registration input", ()=> {
        const result = validateRegistrationInput(validInput);

        expect(result).toEqual({
            success: true,
            data : validInput
        })

    })

    it.each([null, undefined, [], "invalid", 123])(
        "should reject invalid request body: %j",
        (input) => {
            expect(validateRegistrationInput(input)).toEqual({
                success: false,
                errors: {
                    body: "Invalid request body"
                }
            });
        }
    );

    it("should reject missing fields", () => {
        const result = validateRegistrationInput({});

        expect(result).toEqual({
            success: false,
            errors: {
                email: "Email is required",
                displayName: "Display name is required",
                password: "Password is required"
            }
        });
    });

    it("should reject incorrect field types", () => {
        const result = validateRegistrationInput({
            email: 123,
            displayName: true,
            password: []
        });

        expect(result.success).toBe(false);
    });

    it("should normalize email and display name", () => {
        const result = validateRegistrationInput({
            ...validInput,
            email: "  TEST@Example.COM  ",
            displayName: "  Test User  "
        });

        expect(result).toEqual({
            success: true,
            data: validInput
        });
    });

    it.each([
        "",
        "invalid-email",
        "test@",
        "test@example",
        "test@@example.com",
        "test\u0000@example.com",
        `${"a".repeat(243)}@example.com`
    ])("should reject invalid email: %j", (email) => {
        const result = validateRegistrationInput({
            ...validInput,
            email
        });

        expect(result.success).toBe(false);

        if (!result.success) {
            expect(result.errors.email).toBeDefined();
        }
    });

    it.each(["", "   ", "a".repeat(101), "Test\u0000User"])(
        "should reject invalid display name: %j",
        (displayName) => {
            const result = validateRegistrationInput({
                ...validInput,
                displayName
            });

            expect(result.success).toBe(false);

            if (!result.success) {
                expect(result.errors.displayName).toBeDefined();
            }
        }
    );

    it("should accept a 100-character display name", () => {
        expect(validateRegistrationInput({
            ...validInput,
            displayName: "a".repeat(100)
        }).success).toBe(true);
    });

    it.each([14, 129])(
        "should reject password with %i characters",
        (length) => {
            const result = validateRegistrationInput({
                ...validInput,
                password: "a".repeat(length)
            });

            expect(result.success).toBe(false);

            if (!result.success) {
                expect(result.errors.password).toBeDefined();
            }
        }
    );

    it.each([15, 128])(
        "should accept password with %i characters",
        (length) => {
            expect(validateRegistrationInput({
                ...validInput,
                password: "a".repeat(length)
            }).success).toBe(true);
        }
    );

    it("should count Unicode code points correctly", () => {
        expect(validateRegistrationInput({
            ...validInput,
            password: "😀".repeat(14)
        }).success).toBe(false);

        expect(validateRegistrationInput({
            ...validInput,
            password: "😀".repeat(15)
        }).success).toBe(true);
    });

    it("should preserve password whitespace", () => {
        const password = "  My secure password  ";

        const result = validateRegistrationInput({
            ...validInput,
            password
        });

        expect(result).toEqual({
            success: true,
            data: {
                ...validInput,
                password
            }
        });
    });

    it("should report multiple validation errors", () => {
        const result = validateRegistrationInput({
            email: "invalid",
            displayName: " ",
            password: "short"
        });

        expect(result.success).toBe(false);

        if (!result.success) {
            expect(Object.keys(result.errors)).toHaveLength(3);
            expect(result.errors.email).toBeDefined();
            expect(result.errors.displayName).toBeDefined();
            expect(result.errors.password).toBeDefined();
        }
    });
})