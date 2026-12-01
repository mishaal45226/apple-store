"use client";
import { redirect, useRouter } from "next/navigation";
import { useFormik } from "formik";
import Link from "next/link";
import { signupSchema, UserEntity } from "./RegisterTypes";
import Container from "../Container";
import {AiOutlineGoogle} from "react-icons/ai";
import axios from "axios";
import {toast} from 'react-hot-toast';
import {signIn} from "next-auth/react";
import { SafeUser } from "@/types";
import { useEffect } from "react";

const initialValues = {
  first_name: "",
  last_name: "",
  email: "",
  password: "",
};

interface RegisterLogicProps{
    currentUser: SafeUser | null
}


const RegisterLogic: React.FC<RegisterLogicProps> = ({currentUser}) => {
  const router = useRouter();
  useEffect(() => {
    if(currentUser){
      router.push("/");
      router.refresh();
    }
  }, [])
  const { values, errors, touched, handleBlur, handleChange, handleSubmit } =
    useFormik({
      initialValues: initialValues,
      validationSchema: signupSchema,
      onSubmit: async (data) => {
        axios.post('/api/register', { name: `${data.first_name} ${data.last_name}`.trim(), email: data.email, password: data.password }).then(() =>{
          toast.success("Account Created")

          signIn('credentials',{
            email: data.email,
            password: data.password,
            redirect: false,
          }).then((callback)=>{
           if(callback?.ok){
            router.push('/account');
            router.refresh();
            toast.success(`Welcome, ${data.first_name}!`);
           }
           if(callback?.error){
            toast.error(callback.error);
           }
          })
        }).catch((err:any)=> toast.error(err?.response?.data?.error || "something went wrong"))
      },
    });
    if(currentUser){
        return <p className="text-center font-bold text-purple-800 text-lg mt-20">Logged In,  Redirecting.....</p>     
      } 

  return (
    <Container>
        <div>
      <div className="min-h-screen py-8">
        <div className="max-w-md mx-auto bg-purple-100 border-[1.2px] rounded-lg shadow-lg p-8">
          <h1 className="text-2xl text-purple-800 font-semibold text-center mb-8">Join SmartTech</h1>
          <button
              onClick={()=>{signIn('google')}}
              className="flex items-center justify-center bg-purple-300 border border-gray-300 rounded-md py-2 px-4 mb-4 w-full  hover:bg-pink-300 font-semibold"
            >
              <AiOutlineGoogle className="mr-2 " />
              Continue with Google
            </button>
          <form onSubmit={handleSubmit}>
            <div className="mb-4">
              <label htmlFor="first_name" className="block font-bold mb-1">
                First Name:
              </label>
              <input
                type="text"
                id="first_name"
                name="first_name"
                value={values.first_name}
                onChange={handleChange}
                onBlur={handleBlur}
                className="w-full border border-gray-300 rounded-md px-4 py-2 focus:outline-none focus:ring focus:border-blue-300"
              />
              {errors.first_name && touched.first_name ? (
                <p className="text-sm text-rose-600 mt-1">{errors.first_name}</p>
              ) : null}
            </div>
            <div className="mb-4">
              <label htmlFor="last_name" className="block font-bold mb-1">
                Last Name:
              </label>
              <input
                type="text"
                id="last_name"
                name="last_name"
                value={values.last_name}
                onChange={handleChange}
                onBlur={handleBlur}
                className="w-full border border-gray-300 rounded-md px-4 py-2 focus:outline-none focus:ring focus:border-blue-300"
              />
              {errors.last_name && touched.last_name ? (
                <p className="text-sm text-rose-600 mt-1">{errors.last_name}</p>
              ) : null}
            </div>
            <div className="mb-4">
              <label htmlFor="email" className="block font-bold mb-1">
                Email:
              </label>
              <input
                type="email"
                name="email"
                id="email"
                value={values.email}
                onChange={handleChange}
                onBlur={handleBlur}
                className="w-full border border-gray-300 rounded-md px-4 py-2 focus:outline-none focus:ring focus:border-blue-300"
              />
              {errors.email && touched.email ? <p className="text-sm text-rose-600 mt-1">{errors.email}</p> : null}
            </div>
            <div className="mb-4">
              <label htmlFor="password" className="block font-bold mb-1">
                Password:
              </label>
              <input
                type="password"
                id="password"
                name="password"
                value={values.password}
                onChange={handleChange}
                onBlur={handleBlur}
                className="w-full border border-gray-300 rounded-md px-4 py-2 focus:outline-none focus:ring focus:border-blue-300"
              />
              {errors.password && touched.password ? (
                <p className="text-sm text-rose-600 mt-1">{errors.password}</p>
              ) : null}
            </div>

            <button
              className="bg-purple-800 hover:bg-pink-600 text-white font-bold py-2 px-4 rounded-full"
              type="submit"
            >
              Sign Up
            </button>
            <p className="text-md mt-3 ">Already have an Account? <Link className="underline text-purple-800" href='/login'> Login
            </Link></p>
          </form>
        </div>
      </div>
    </div>
    </Container>
   
  );
};

export default RegisterLogic;
