import { insert } from "../utils/database";
import { CreateUserInput, PublicUser } from "../types/User";


interface UserRow {
    id: string;
    email: string;
    display_name: string;
    created_at: Date;
}

export async function createUser(input: CreateUserInput): Promise<PublicUser> {


    const insertData = {
        email: input.email,
        display_name: input.displayName,
        password_hash: input.passwordHash
    }

    const userInsertResult = await insert<UserRow>("users",insertData,["id","email","display_name","created_at"]);
    const user = userInsertResult.rows[0];

    if(!user) {
        throw new Error("Failed to create user");
    }
    
    return {
        id : user.id,
        displayName : user.display_name,
        email : user.email,
        createdAt : user.created_at
    }

}