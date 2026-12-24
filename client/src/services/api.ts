import { ApiError } from "./apiError";

export async function apiGet<T>(endpoint: string):Promise<T> {
    const response = await fetch(endpoint, {
        headers : {
            "x-api-key" : "sentinel123"
        }
    });
    if(!response.ok) throw new Error ("API request failed")
    
    const data = await response.json();
    return data;
}

export async function apiPost<T>(
        endpoint: string, 
        body: FormData | object, 
        requiresAPIKey: boolean = true
    ):Promise<T> {

    const isFormData = body instanceof FormData;
    const requestBody = isFormData ? body : JSON.stringify(body);
    const headers = new Headers()
    if(requiresAPIKey) {
        headers.set("x-api-key" , "sentinel123")
    }
    if(!isFormData) {
        headers.set("Content-Type", "application/json")
    }

    const response = await fetch(endpoint, {
        method : "POST",
        headers : headers,
        body : requestBody
    })

    let data: unknown;
    
    try {
        data = await response.json();
    } catch {
        throw new ApiError(
            "Invalid server response",
            response.status,
            undefined
        );
    }

    if (!response.ok) {
        throw new ApiError("API request failed", response.status, data);
    }

    return data as T;

} 