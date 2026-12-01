"use client";
import { useRouter, useSearchParams } from "next/navigation";
import React, { useEffect, useState } from "react";
import { useFormik } from "formik";
import Link from "next/link";
import { FcGoogle } from "react-icons/fc";
import { MdErrorOutline } from "react-icons/md";
import { toast } from "react-hot-toast";
import { getSession, signIn } from "next-auth/react";
import { LoginEntity, loginSchema } from "./LoginType";
import { SafeUser } from "@/types";
import AuthShell from "../components/auth/AuthShell";
import PasswordInput from "../components/auth/PasswordInput";

interface LoginLogicProps{
  currentUser: SafeUser | null
}

const initialValues = { email: "", password: "" };

const LoginLogic:React.FC<LoginLogicProps> = ({currentUser}) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextParam = searchParams?.get("next");
  // only allow redirects inside this website
  const safeNext = nextParam && nextParam.startsWith("/") && !nextParam.startsWith("//") ? nextParam : null;
  const [formError, setFormError] = useState<string | null>(null)

  // admin -> dashboard, customer -> their account page (unless they came from a specific page)
  const destination = (role?: string) => {
    if (safeNext && !(safeNext.startsWith("/admin") && role !== "ADMIN")) return safeNext;
    return role === "ADMIN" ? "/admin" : "/account";
  };

  useEffect(() => {
    if(currentUser){
      router.push(destination(currentUser.role));
      router.refresh();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const { values, errors, touched, handleBlur, handleChange, handleSubmit, isSubmitting } = useFormik({
    initialValues,
    validationSchema: loginSchema,
    onSubmit : async (data:LoginEntity) => {
      setFormError(null)
      const callback = await signIn("credentials", { ...data, redirect: false });
      if(callback?.error){
        setFormError("That email and password don't match an account. Check them and try again.")
        return;
      }
      if(callback?.ok){
        const session = await getSession();
        const firstName = session?.user?.name?.split(" ")[0];
        toast.success(firstName ? `Welcome back, ${firstName}` : "Welcome back");
        router.push(destination((session?.user as any)?.role));
        router.refresh();
      }
    },
  });

  if(currentUser){
    return <p className="mt-20 text-center text-lg font-semibold" role="status">You&apos;re already logged in. Taking you to your account…</p>
  }

  const checkoutHint = safeNext === "/checkout"

  return (
    <AuthShell title="Log in" text={checkoutHint ? "Log in to finish your order. Your cart is saved." : "Welcome back to SmartTech."}>
      <button
        type="button"
        onClick={() => signIn("google", { callbackUrl: safeNext || "/account" })}
        className="btn-outline btn-lg w-full"
      >
        <FcGoogle size={22} aria-hidden="true"/> Continue with Google
      </button>

      <div className="my-6 flex items-center gap-3 text-sm text-ink-faint"><span className="h-px flex-1 bg-line"/> or with email <span className="h-px flex-1 bg-line"/></div>

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
        {formError && (
          <p role="alert" className="flex items-start gap-2 rounded-field bg-bad-soft px-4 py-3 text-sm font-semibold text-bad"><MdErrorOutline size={18} className="mt-0.5 shrink-0"/>{formError}</p>
        )}
        <div>
          <label htmlFor="email" className="field-label">Email</label>
          <input type="email" name="email" id="email" value={values.email} onChange={handleChange} onBlur={handleBlur}
            autoComplete="email" placeholder="you@example.com" className="input"
            aria-invalid={!!(errors.email && touched.email)} aria-describedby={errors.email && touched.email ? "email-error" : undefined}/>
          {errors.email && touched.email ? <p id="email-error" className="field-error"><MdErrorOutline/>{errors.email}</p> : null}
        </div>
        <div>
          <label htmlFor="password" className="field-label">Password</label>
          <PasswordInput id="password" name="password" value={values.password} onChange={handleChange} onBlur={handleBlur}
            autoComplete="current-password" aria-invalid={!!(errors.password && touched.password)} aria-describedby={errors.password && touched.password ? "password-error" : undefined}/>
          {errors.password && touched.password ? <p id="password-error" className="field-error"><MdErrorOutline/>{errors.password}</p> : null}
        </div>
        <button className="btn-primary btn-lg w-full" type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Logging in…" : "Log in"}
        </button>
        <p className="text-center text-sm text-ink-muted">
          New to SmartTech?{" "}
          <Link className="link" href={safeNext ? `/register?next=${encodeURIComponent(safeNext)}` : "/register"}>Create an account</Link>
        </p>
      </form>
    </AuthShell>
  );
}
export default LoginLogic;
