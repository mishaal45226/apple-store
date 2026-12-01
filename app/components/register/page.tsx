import Container from "../Container";
import { getCurrentUser } from "@/actions/getCurrentUser"
import RegisterLogic from "./RegisterLogic";


const Register = async() => {
  const currentUser = await getCurrentUser();
  return (
    <Container>
      <RegisterLogic currentUser={currentUser}/>
    </Container>
  )
}

export default Register;