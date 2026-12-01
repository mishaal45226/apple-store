import { getCurrentUser } from "@/actions/getCurrentUser";
import Container from "../components/Container";
import CartClient from "./CartClient";

// The cart works without an account (it is saved in the browser). Login is asked for at checkout.
const Cart = async() => {
  const currentUser = await getCurrentUser();
  return (
    <div className="pb-16 pt-8">
      <Container>
        <CartClient currentUser={currentUser}/>
      </Container>
    </div>
  )
}

export default Cart;
