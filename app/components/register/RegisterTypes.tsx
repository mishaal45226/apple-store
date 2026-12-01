import * as Yup from "yup";
export interface UserEntity{
    first_name?: string;
    last_name?: string;
    email?: string;
    password?: string;
}

export const signupSchema = Yup.object({
    first_name: Yup.string().trim().min(2, "First name needs at least 2 letters").max(30, "Keep it under 30 characters").required("Enter your first name"),
    last_name: Yup.string().trim().min(2, "Last name needs at least 2 letters").max(30, "Keep it under 30 characters").required("Enter your last name"),
    email: Yup.string().email("Enter a valid email address, like name@example.com").required("Enter your email"),
    password: Yup.string().min(8, "Use at least 8 characters").required("Choose a password"),
})
