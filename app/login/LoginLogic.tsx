"use client";
import { useRouter, useSearchParams } from "next/navigation";
import React, { useEffect } from "react";
import { useFormik } from "formik";
import Link from "next/link";
import { LoginEntity, loginSchema } from "./LoginType";
import Container from "../components/Container";
import { AiOutlineGoogle } from "react-icons/ai";
import { toast } from "react-hot-toast";
import { getSession, signIn } from "next-auth/react";
import { SafeUser } from "@/types";

interface LoginLogicProps{
    currentUser: SafeUser | null
}

const initialValues = {
  email: "",
  password: "",
};

const LoginLogic:React.FC<LoginLogicProps> = ({currentUser}) => {

  const router = useRouter();
  const searchParams = useSearchParams();
  const nextParam = searchParams?.get("next");
  // only allow redirects inside this website
  const safeNext = nextParam && nextParam.startsWith("/") && !nextParam.startsWith("//") ? nextParam : null;

  // admin -> dashboard, customer -> their account page (unless they came from a specific page)
  const destination = (role?: string) => {
    // a customer must never be sent to an admin page
    if (safeNext && !(safeNext.startsWith("/admin") && role !== "ADMIN")) return safeNext;
    return role === "ADMIN" ? "/admin" : "/account";
  };

  useEffect(() => {
    if(currentUser){
      router.push(destination(currentUser.role));
      router.refresh();
    }
  }, [])

  const { values, errors, touched, handleBlur, handleChange, handleSubmit, isSubmitting } =
    useFormik({
      initialValues: initialValues,
      validationSchema: loginSchema,
      onSubmit : async (data:LoginEntity) => {
        const callback = await signIn("credentials", { ...data, redirect: false });

        if(callback?.error){
          toast.error(callback.error === "CredentialsSignin" ? "Invalid email or password" : callback.error);
          return;
        }

        if(callback?.ok){
          const session = await getSession();
          const firstName = session?.user?.name?.split(" ")[0];
          toast.success(firstName ? `Welcome, ${firstName}!` : "Welcome back!");
          router.push(destination((session?.user as any)?.role));
          router.refresh();
        }
      },
    });

  if(currentUser){
    return <p className="text-center font-bold text-purple-800 text-lg mt-20">You are already logged in. Redirecting...</p>
  }

  return (
    <Container>
      <div className="min-h-[70vh] py-10">
        <div className="max-w-md mx-auto bg-white border border-slate-200 rounded-2xl shadow-lg p-8">
          <h2 className="text-2xl text-purple-800 font-bold text-center mb-1">Welcome back</h2>
          <p className="text-slate-500 text-center mb-6">Log in to your SmartTech account</p>

          <button
            type="button"
            onClick={()=>{signIn("google", { callbackUrl: safeNext || "/account" })}}
            className="flex items-center justify-center bg-white border border-slate-300 rounded-md py-2 px-4 mb-5 w-full hover:bg-slate-50 font-semibold transition"
          >
            <AiOutlineGoogle className="mr-2 text-xl" />
            Continue with Google
          </button>

          <div className="flex items-center gap-3 mb-5 text-slate-400 text-sm">
            <hr className="flex-grow"/> or <hr className="flex-grow"/>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="mb-4">
              <label htmlFor="email" className="block font-semibold mb-1">Email</label>
              <input
                type="email"
                name="email"
                id="email"
                value={values.email}
                onChange={handleChange}
                onBlur={handleBlur}
                className="w-full border border-slate-300 rounded-md px-4 py-2 focus:outline-none focus:ring-2 focus:ring-purple-300"
              />
              {errors.email && touched.email ? <p className="text-sm text-rose-600 mt-1">{errors.email}</p> : null}
            </div>
            <div className="mb-6">
              <label htmlFor="password" className="block font-semibold mb-1">Password</label>
              <input
                type="password"
                id="password"
                name="password"
                value={values.password}
                onChange={handleChange}
                onBlur={handleBlur}
                className="w-full border border-slate-300 rounded-md px-4 py-2 focus:outline-none focus:ring-2 focus:ring-purple-300"
              />
              {errors.password && touched.password ? <p className="text-sm text-rose-600 mt-1">{errors.password}</p> : null}
            </div>
            <button
              className="w-full bg-purple-700 hover:bg-purple-800 disabled:opacity-60 text-white font-bold py-2.5 px-4 rounded-md transition"
              type="submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Logging in..." : "Log In"}
            </button>
            <p className="text-sm mt-4 text-center">
              Don&apos;t have an account?{" "}
              <Link className="underline text-purple-800 font-medium" href="/components/register">Sign Up</Link>
            </p>
          </form>
        </div>
      </div>
    </Container>
  );
}
export default LoginLogic;
