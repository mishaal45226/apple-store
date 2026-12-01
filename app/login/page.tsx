import { getCurrentUser } from "@/actions/getCurrentUser"
import Container from "../components/Container"
import LoginLogic from "./LoginLogic"



const Login = async() => {
  const currentUser = await getCurrentUser();
  return (
    <Container>
      <LoginLogic currentUser={currentUser}></LoginLogic>
    </Container>
  )
}

export default Login