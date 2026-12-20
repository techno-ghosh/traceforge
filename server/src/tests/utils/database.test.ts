// learning new concept, mocking.

import { describe, it, expect, vi, beforeEach } from "vitest";
import { insert } from "../../utils/database";
import { pool } from "../../config/database";
import type { QueryResult } from "pg";
const { mockQuery } = vi.hoisted(() => ({
    mockQuery: vi.fn<
        (sql: string, values: unknown[]) => Promise<QueryResult>
    >()
}));

describe("insert", () => {

    beforeEach(() => {
        vi.resetAllMocks();
    });

    it("should generate a parameterized INSERT query", async () => {

        await insert("users", {
            email: "test@example.com",
            display_name: "Test User"
        }, ["id"]);

        expect(pool.query).toHaveBeenCalledWith(
            'INSERT INTO "users" ("email", "display_name") VALUES ($1, $2) RETURNING "id"',
            ["test@example.com", "Test User"]
        );

        expect(pool.query).toHaveBeenCalledTimes(1);
    });

    it("should return the complete query result", async () => {

        const mockResult = {
            command: "INSERT",
            rowCount: 1,
            oid: 0,
            fields: [],
            rows: [
                {
                    id: "1",
                    email: "test@example.com"
                }
            ]
        };


        mockQuery.mockResolvedValue(mockResult);

        const result = await insert(
            "users",
            { email: "test@example.com" },
            ["id", "email"]
        );

        expect(result).toEqual(mockResult);
    });

        it("should omit RETURNING when not provided", async () => {
        await insert("users", {
            email: "test@example.com"
        });

        expect(mockQuery).toHaveBeenCalledWith(
            'INSERT INTO "users" ("email") VALUES ($1) ',
            ["test@example.com"]
        );
    });

    it("should omit RETURNING when the array is empty", async () => {
        await insert("users", {
            email: "test@example.com"
        }, []);

        expect(mockQuery).toHaveBeenCalledWith(
            'INSERT INTO "users" ("email") VALUES ($1) ',
            ["test@example.com"]
        );
    });

    it("should reject empty insertion data", async () => {
        await expect(insert("users", {}))
            .rejects.toThrow("Insert data cannot be empty");

        expect(mockQuery).not.toHaveBeenCalled();
    });

    it("should reject invalid table names", async () => {
        await expect(insert("invalid-table", {
            email: "test@example.com"
        })).rejects.toThrow("Invalid SQL identifier");

        expect(mockQuery).not.toHaveBeenCalled();
    });

    it("should reject invalid column names", async () => {
        await expect(insert("users", {
            "invalid-column": "test@example.com"
        })).rejects.toThrow("Invalid SQL identifier");

        expect(mockQuery).not.toHaveBeenCalled();
    });

    it("should reject invalid returning columns", async () => {
        await expect(insert("users", {
            email: "test@example.com"
        }, ["invalid-column"]))
            .rejects.toThrow("Invalid SQL identifier");

        expect(mockQuery).not.toHaveBeenCalled();
    });

    it("should keep SQL-like values parameterized", async () => {
        const value = "O'Connor";

        await insert("users", {
            display_name: value
        });

        expect(mockQuery).toHaveBeenCalledWith(
            'INSERT INTO "users" ("display_name") VALUES ($1) ',
            [value]
        );
    });

    it("should propagate database errors", async () => {
        const error = new Error("Database connection failed");

        mockQuery.mockRejectedValue(error);

        await expect(insert("users", {
            email: "test@example.com"
        })).rejects.toBe(error);
    });

});



vi.mock("../../config/database", () => ({
    pool: {
        query: mockQuery
    }
}));