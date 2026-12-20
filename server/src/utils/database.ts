import { pool } from "../config/database";
import type { QueryResult, QueryResultRow } from "pg";

type DatabaseValue = string | number | boolean | Date | null;

type InsertData = Record<string, DatabaseValue>;


export async function insert<T extends QueryResultRow>(
    table: string,
    data: InsertData,
    returning?: string[]
): Promise<QueryResult<T>> {

    const columns = Object.keys(data);
    const values = Object.values(data);

    if(columns.length === 0) throw new Error("Insert data cannot be empty");
    
    const placeHolders = columns.map((_, index) => `$${index+1}`).join(", ")

    const quotedTable = quoteIdentifier(table);
    const quotedColumns = columns.map(quoteIdentifier).join(", ")
    
    const returningClause = returning?.length  ? `RETURNING ${returning.map(quoteIdentifier).join(", ")}` : "";

    const query = `INSERT INTO ${quotedTable} (${quotedColumns}) VALUES (${placeHolders}) ${returningClause}`;

    return pool.query<T>(query,values);

}

function quoteIdentifier(identifier: string): string {
    if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(identifier)) {
        throw new Error("Invalid SQL identifier");
    }

    return `"${identifier}"`;
}