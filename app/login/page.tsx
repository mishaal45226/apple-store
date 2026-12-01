import { Suspense } from "react"
import { getCurrentUser } from "@/actions/getCurrentUser"
import LoginLogic from "./LoginLogic"

const Login = async() => {
  const currentUser = await getCurrentUser();
  return (
    <Suspense>
      <LoginLogic currentUser={currentUser}/>
    </Suspense>
  )
}

export default Login
