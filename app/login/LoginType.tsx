import * as Yup from "yup";
export interface LoginEntity{
  email: string;
  password: string;
}
export const loginSchema = Yup.object({
  email: Yup.string().email("Enter a valid email address, like name@example.com").required("Enter your email"),
  password: Yup.string().min(8, "Passwords are at least 8 characters").required("Enter your password"),
})
