import * as Yup from "yup";
export interface LoginEntity{
    email: string;
      password: string;
  }
  export const loginSchema = Yup.object({
    email: Yup.string().email().required("Please Enter Your Email"),
    password: Yup.string().min(8).required("Enter a 8 Digit Valid Password"),
  })