import { describe, it, expect, vi, beforeEach } from "vitest";
import { registerUser } from "../../services/authService";
import type { PublicUser, CreateUserInput } from "../../types/User";

const { mockHashPassword, mockCreateUser } = vi.hoisted(() => ({
    mockHashPassword: vi.fn<
        (password: string) => Promise<string>
    >(),
    mockCreateUser: vi.fn<
        (input: CreateUserInput) => Promise<PublicUser>
    >()
}));

vi.mock("../../utils/password", () => ({
    hashPassword: mockHashPassword
}));

vi.mock("../../repositories/userRepository", () => ({
    createUser: mockCreateUser
}));

const validInput = {
    email: "test@example.com",
    displayName: "Test User",
    password: "MyStrongPassword123!"
};

const mockUser: PublicUser = {
    id: "1",
    email: "test@example.com",
    displayName: "Test User",
    createdAt: new Date("2026-12-20T10:00:00Z")
};

describe("registerUser", () => {

    beforeEach(() => {
        vi.resetAllMocks();

        mockHashPassword.mockResolvedValue("mocked-hash");
        mockCreateUser.mockResolvedValue(mockUser);
    });

    it("should successfully register a valid user", async () => {

        const result = await registerUser(validInput);

        expect(result).toEqual({
            success: true,
            data: mockUser
        });
    });

    it("should reject invalid input before hashing or insertion", async () => {

        const result = await registerUser({
            ...validInput,
            email: "invalid-email"
        });

        expect(result).toMatchObject({
            success: false,
            status: 400,
            message: "Validation failed",
            errors: {
                email: "Invalid email address"
            }
        });

        expect(mockHashPassword).not.toHaveBeenCalled();
        expect(mockCreateUser).not.toHaveBeenCalled();
    });

    it("should pass the hashed password to the repository", async () => {

        await registerUser(validInput);

        expect(mockHashPassword).toHaveBeenCalledWith(
            validInput.password
        );

        expect(mockCreateUser).toHaveBeenCalledWith({
            email: validInput.email,
            displayName: validInput.displayName,
            passwordHash: "mocked-hash"
        });
    });

    it("should handle duplicate email errors", async () => {

        mockCreateUser.mockRejectedValue({
            code: "23505",
            constraint: "users_email_lower_idx"
        });

        const result = await registerUser(validInput);

       expect(result).toEqual({
            success: false,
            status: 409,
            message: "Registration failed",
            errors: {
                email: "An account with this email already exists"
            }
        });
    });

    it("should propagate unexpected database errors", async () => {

        const error = new Error("Database connection failed");

        mockCreateUser.mockRejectedValue(error);

        await expect(registerUser(validInput))
            .rejects.toBe(error);
    });

    it("should propagate password hashing failures", async () => {

        const error = new Error("Password hashing failed");

        mockHashPassword.mockRejectedValue(error);

        await expect(registerUser(validInput))
            .rejects.toBe(error);

        expect(mockCreateUser).not.toHaveBeenCalled();
    });

    it("should not mistake other unique violations for duplicate emails", async () => {

        const error = {
            code: "23505",
            constraint: "another_unique_constraint"
        };

        mockCreateUser.mockRejectedValue(error);

        await expect(registerUser(validInput))
            .rejects.toBe(error);
    });

});