export interface RegisterUserInput {
    email : string;
    password: string;
    displayName: string;
}

export interface CreateUserInput {
    email : string;
    passwordHash: string;
    displayName: string;
}

export interface PublicUser {
    id: string;
    email: string;
    displayName: string;
    createdAt: Date;
}