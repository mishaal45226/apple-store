"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { useFormik } from "formik";
import Link from "next/link";
import { useEffect, useState } from "react";
import axios from "axios";
import { toast } from 'react-hot-toast';
import { signIn } from "next-auth/react";
import { FcGoogle } from "react-icons/fc";
import { MdCheckCircle, MdErrorOutline, MdRadioButtonUnchecked } from "react-icons/md";
import { signupSchema } from "./RegisterTypes";
import { SafeUser } from "@/types";
import AuthShell from "../auth/AuthShell";
import PasswordInput from "../auth/PasswordInput";

const initialValues = { first_name: "", last_name: "", email: "", password: "" };

interface RegisterLogicProps{
  currentUser: SafeUser | null
}

const RegisterLogic: React.FC<RegisterLogicProps> = ({currentUser}) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextParam = searchParams?.get("next");
  const safeNext = nextParam && nextParam.startsWith("/") && !nextParam.startsWith("//") && !nextParam.startsWith("/admin") ? nextParam : null;
  const [formError, setFormError] = useState<string | null>(null)

  useEffect(() => {
    if(currentUser){
      router.push(safeNext || "/");
      router.refresh();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const { values, errors, touched, handleBlur, handleChange, handleSubmit, isSubmitting } = useFormik({
    initialValues,
    validationSchema: signupSchema,
    onSubmit: async (data) => {
      setFormError(null)
      try {
        await axios.post('/api/register', { name: `${data.first_name} ${data.last_name}`.trim(), email: data.email, password: data.password })
        const callback = await signIn('credentials', { email: data.email, password: data.password, redirect: false })
        if (callback?.ok) {
          toast.success(`Welcome to SmartTech, ${data.first_name}`);
          router.push(safeNext || '/account');
          router.refresh();
        } else {
          router.push('/login')
        }
      } catch (err: any) {
        setFormError(err?.response?.data?.error || "Your account couldn't be created. Try again.")
      }
    },
  });

  if(currentUser){
    return <p className="mt-20 text-center text-lg font-semibold" role="status">You&apos;re logged in. Redirecting…</p>
  }

  const field = (id: keyof typeof initialValues, label: string, type = "text", autoComplete?: string, placeholder?: string) => {
    const err = errors[id] && touched[id] ? errors[id] : null
    return (
      <div>
        <label htmlFor={id} className="field-label">{label}</label>
        <input id={id} name={id} type={type} value={values[id]} onChange={handleChange} onBlur={handleBlur} autoComplete={autoComplete} placeholder={placeholder}
          className="input" aria-invalid={!!err} aria-describedby={err ? `${id}-error` : undefined}/>
        {err && <p id={`${id}-error`} className="field-error"><MdErrorOutline/>{err}</p>}
      </div>
    )
  }

  const pwLong = values.password.length >= 8
  const pwErr = errors.password && touched.password ? errors.password : null

  return (
    <AuthShell title="Create your account" text="It takes a minute. You'll be able to track orders and get email confirmations.">
      <button type="button" onClick={() => signIn('google', { callbackUrl: safeNext || "/account" })} className="btn-outline btn-lg w-full">
        <FcGoogle size={22} aria-hidden="true"/> Sign up with Google
      </button>
      <div className="my-6 flex items-center gap-3 text-sm text-ink-faint"><span className="h-px flex-1 bg-line"/> or with email <span className="h-px flex-1 bg-line"/></div>

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
        {formError && (
          <p role="alert" className="flex items-start gap-2 rounded-field bg-bad-soft px-4 py-3 text-sm font-semibold text-bad">
            <MdErrorOutline size={18} className="mt-0.5 shrink-0"/>
            <span>{formError}{formError.includes("already registered") && <> <Link href="/login" className="underline">Log in instead</Link></>}</span>
          </p>
        )}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          {field("first_name", "First name", "text", "given-name")}
          {field("last_name", "Last name", "text", "family-name")}
        </div>
        {field("email", "Email", "email", "email", "you@example.com")}
        <div>
          <label htmlFor="password" className="field-label">Password</label>
          <PasswordInput id="password" name="password" value={values.password} onChange={handleChange} onBlur={handleBlur} autoComplete="new-password"
            aria-invalid={!!pwErr} aria-describedby="password-rule"/>
          <p id="password-rule" className={`mt-1.5 flex items-center gap-1.5 text-[13px] font-medium ${pwLong ? "text-ok" : pwErr ? "text-bad" : "text-ink-muted"}`}>
            {pwLong ? <MdCheckCircle aria-hidden="true"/> : <MdRadioButtonUnchecked aria-hidden="true"/>} At least 8 characters
          </p>
        </div>
        <button className="btn-primary btn-lg w-full" type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Creating your account…" : "Create account"}
        </button>
        <p className="text-center text-sm text-ink-muted">
          Already have an account? <Link className="link" href={safeNext ? `/login?next=${encodeURIComponent(safeNext)}` : '/login'}>Log in</Link>
        </p>
      </form>
    </AuthShell>
  );
};

export default RegisterLogic;
