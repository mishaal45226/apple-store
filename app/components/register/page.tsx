import { Suspense } from "react"
import { getCurrentUser } from "@/actions/getCurrentUser"
import RegisterLogic from "./RegisterLogic";

const Register = async() => {
  const currentUser = await getCurrentUser();
  return (
    <Suspense>
      <RegisterLogic currentUser={currentUser}/>
    </Suspense>
  )
}

export default Register;
