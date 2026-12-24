export interface RegisterUser {
    email : string;
    password: string;
    displayName: string;
}

export interface PublicUser {
    id : string;
    displayName: string;
    email: string;
    createdAt: string;
}

export interface RegisterResponse {
    success: true;
    data: PublicUser
}