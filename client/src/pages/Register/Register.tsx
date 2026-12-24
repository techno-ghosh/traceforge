import "./Register.css";
import AuthLayout from "../../components/AuthLayout/AuthLayout";
import { useState } from "react";
import type { ChangeEvent, SubmitEvent, FocusEvent } from "react";
import { registerUser } from "../../services/authService";
import { ApiError } from "../../services/apiError";
import { parseApiError } from "../../utils/parseApiError";
import PasswordVisibilityIcon from "../../components/PasswordVisibilityIcon/PasswordVisibilityIcon";
interface RegistrationFormData {
    displayName: string;
    email: string;
    password: string;
    confirmPassword: string;
}

interface RegistrationRequestState {
    status: "idle" | "submitting" | "success" | "error";
    error: string;
}

type RegistrationErrors = Partial<Record<keyof RegistrationFormData, string>>;
type RegistrationTouched = Partial<Record<keyof RegistrationFormData, boolean>>;

export default function Register() {

    const [formData, setFormData] = useState<RegistrationFormData>({
        password: "",
        displayName: "",
        email: "",
        confirmPassword: ""
    });

    const [touched, setTouched] = useState<RegistrationTouched>({});

    const [errors, setErrors] = useState<RegistrationErrors>({})

    const [showPassword, setShowPassword] = useState<boolean>(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState<boolean>(false);

    const [requestState, setRequestState] = useState<RegistrationRequestState>({
        status: "idle",
        error: ""
    });

    const isFormLocked =
    requestState.status === "submitting" ||
    requestState.status === "success";

    const passwordLength = Array.from(formData.password).length;

    const passwordLengthValid =
        passwordLength >= 15 && passwordLength <= 128;


    function handleChange(event: ChangeEvent<HTMLInputElement>) {

        const name = event.currentTarget.name as keyof RegistrationFormData;
        const value = event.currentTarget.value;

        const nextFormData = {
            ...formData,
            [name] : value
        }

        const validationErrors = validateRegistration(nextFormData);
        if(touched[name]) {
           setErrors(previous => ({
            ...previous,
            [name] : validationErrors[name]
           }))

        }

        if(name === "password" && touched.confirmPassword) {
            setErrors(previous => ({
            ...previous,
            confirmPassword : validationErrors.confirmPassword
           }))
          }

        setFormData(nextFormData)
        
    }

    function handleBlur(event: FocusEvent<HTMLInputElement>) {

        const name = event.currentTarget.name as keyof RegistrationFormData;
        const validationErrors = validateRegistration(formData);
        setErrors(previous => ({
            ...previous,
            [name] : validationErrors[name]
        }))
        setTouched(previous => ({
            ...previous,
            [name] : true
        }))
    }

    async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        if (isFormLocked) {
            return;
        }
        
                
        setTouched({
            displayName : true,
            email: true,
            password : true,
            confirmPassword : true
        })

        const validationErrors = validateRegistration(formData)
        setErrors(validationErrors);
        if(Object.keys(validationErrors).length > 0) {
            
            return;
        }

        setRequestState({
            status : "submitting",
            error: ""
        });

        const payload = {
            displayName: formData.displayName,
            email: formData.email,
            password: formData.password
        }

        try {

            await registerUser(payload);
            setRequestState({
                status : "success",
                error: ""
            });
            
        } catch (error) {
            if (error instanceof ApiError) {
                const parsed = parseApiError(
                    error.body,
                    "Registration failed"
                );
                
                const fieldErrors: RegistrationErrors = {};

                for (const field of ["email", "displayName", "password"] as const) {
                    if (parsed.errors[field]) {
                        fieldErrors[field] = parsed.errors[field];
                    }
                }

                setErrors(previous => ({
                    ...previous,
                    ...fieldErrors
                }));

                setRequestState({
                    status: "error",
                    error: parsed.errors.body ||
                        (Object.keys(fieldErrors).length === 0
                            ? parsed.message
                            : "")
                });

                return;
            }

            setRequestState({
                status: "error",
                error: "Unable to complete registration. Please try again."
            });
        }

    }


    return (
        <AuthLayout>
            
            <form 
                onSubmit={handleSubmit} 
                className="registration-form" 
                noValidate
                >
                <div className="registration-header">
                    <h1>Create your account</h1>
                    <p>Get started with TraceForge.</p>
                </div>
                <div className="form-field">
                    <label htmlFor="displayName">Display Name</label>
                    <input 
                        id="displayName"
                        type="text" 
                        name="displayName"
                        value={formData.displayName}
                        onChange={handleChange}
                        autoComplete="nickname"
                        placeholder="Enter your display name"
                        aria-invalid={!!errors.displayName}
                        aria-describedby={errors.displayName ? "displayName-error" : undefined}
                        onBlur={handleBlur}
                        disabled={isFormLocked}
                    />
                    { errors.displayName && (<p id="displayName-error" className="field-error">{ errors.displayName }</p>) }
                </div>
                <div className="form-field">
                    <label htmlFor="email">Email Address</label>
                    <input 
                        id="email"
                        type="email" 
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        autoComplete="email"
                        placeholder="you@example.com"
                        aria-invalid={!!errors.email}
                        aria-describedby={errors.email ? "email-error" : undefined}
                        onBlur={handleBlur}
                        disabled={isFormLocked}
                    />
                    { errors.email && (<p id="email-error" className="field-error">{ errors.email }</p>) }
                </div>
                <div className="form-field">
                <label htmlFor="password">Password</label>

                <div className="password-input-wrapper">
                    <input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        name="password"
                        value={formData.password}
                        onChange={handleChange}
                        autoComplete="new-password"
                        placeholder="Enter your password"
                        aria-invalid={!!errors.password}
                        aria-describedby={
                            errors.password
                                ? "password-requirement password-error"
                                : "password-requirement"
                        }
                        onBlur={handleBlur}
                        disabled={isFormLocked}
                    />

                    <button
                        type="button"
                        className="password-toggle"
                        aria-label={showPassword ? "Hide password" : "Show password"}
                        onMouseDown={event => event.preventDefault()}
                        onClick={() => setShowPassword(previous => !previous)}
                        disabled={isFormLocked}
                    >
                        <PasswordVisibilityIcon visible={showPassword} />
                    </button>
                </div>

                <div className="password-requirement" id="password-requirement">
                    <div className="password-progress" aria-hidden="true">
                        <div
                            className={`password-progress-fill ${
                                passwordLengthValid ? "valid" : ""
                            }`}
                            style={{
                                width: `${Math.min(passwordLength / 15, 1) * 100}%`
                            }}
                        />
                    </div>

                    <div className="password-requirement-text">
                        <span>Use 15–128 characters</span>
                        <span>{passwordLength}/128</span>
                    </div>
                </div>

                {errors.password && (
                    <p id="password-error" className="field-error">
                        {errors.password}
                    </p>
                )}
            </div>
            <div className="form-field">
                <label htmlFor="confirmPassword">Confirm Password</label>

                <div className="password-input-wrapper">
                    <input
                        id="confirmPassword"
                        type={showConfirmPassword ? "text" : "password"}
                        name="confirmPassword"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        autoComplete="new-password"
                        placeholder="Re-enter your password"
                        aria-invalid={!!errors.confirmPassword}
                        aria-describedby={
                            errors.confirmPassword
                                ? "confirmPassword-error"
                                : undefined
                        }
                        onBlur={handleBlur}
                        disabled={isFormLocked}
                    />

                    <button
                        type="button"
                        className="password-toggle"
                        aria-label={
                            showConfirmPassword
                                ? "Hide confirmation password"
                                : "Show confirmation password"
                        }
                        onMouseDown={event => event.preventDefault()}
                        onClick={() => setShowConfirmPassword(previous => !previous)}
                        disabled={isFormLocked}
                    >
                        <PasswordVisibilityIcon visible={showConfirmPassword} />
                    </button>
                </div>

                {errors.confirmPassword && (
                    <p id="confirmPassword-error" className="field-error">
                        {errors.confirmPassword}
                    </p>
                )}
            </div>
                {requestState.status === "error" && requestState.error && (
                    <p role="alert" className="request-message request-error">
                        {requestState.error}
                    </p>
                )}

                {requestState.status === "success" && (
                    <p role="status" className="request-message request-success">
                        Your account has been created successfully.
                    </p>
                )}
                <button type="submit" 
                    disabled={requestState.status === "submitting" || requestState.status === "success"}
                >{ requestState.status === "submitting" ? "Creating account" : "Create Account"}</button>
            </form>
        </AuthLayout>
    );
}

function validateRegistration(data: RegistrationFormData):RegistrationErrors {
    const validationErrors: RegistrationErrors = {};
    const emailRegex = /^[^\s@\u0000]+@[^\s@\u0000]+\.[^\s@\u0000]+$/;
    const displayName = data.displayName.trim();
    const email = data.email.toLowerCase().trim();
    const displayNameLength = Array.from(displayName).length;
    const passwordLength = Array.from(data.password).length;

    if(displayNameLength === 0) {
        validationErrors.displayName = "Please enter display name";
    } else if(displayNameLength > 100) {
        validationErrors.displayName = "Display name too long";
    } else if (displayName.includes("\u0000")) {
        validationErrors.displayName = "Invalid Character found in display name";
    }

    if(email === "") {
        validationErrors.email = "Please enter email"
    }  else if (email.length > 254) {
        validationErrors.email = "Email address is too long";
    } else if (!emailRegex.test(email)) {
        validationErrors.email = "Invalid email"
    }

    if(passwordLength === 0) {
        validationErrors.password = "Please enter password"
    } else if (passwordLength < 15) {
        validationErrors.password = "Password length cannot be less than 15 characters"
    } else if (passwordLength > 128) {
        validationErrors.password = "Password length cannot be more than 128 characters"
    }

    if (data.confirmPassword === "") {
        validationErrors.confirmPassword = "Please enter password again";
    } else if (data.confirmPassword !== data.password) {
        validationErrors.confirmPassword = "Passwords don't match";
    }
    
    return validationErrors;
}