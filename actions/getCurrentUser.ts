import { authOptions } from "@/pages/api/auth/[...nextauth]";
// getServerSession is a function provided by NextAuth to retrieve the session information on the server-side.
import { getServerSession } from "next-auth";
import prisma from "@/libs/prismadb"

export async function getSession(){
    return await getServerSession(authOptions)
}
export async function getCurrentUser() {
    try {
        const session = await getSession()
       // it checks email exist
        if(!session?.user?.email){
            return null
        }
      // This is a Prisma function used to find a single user in the database.
// where: { email: session?.user?.email }: It tries to find a user whose email matches the email stored in the session?.user?.email property.
// session?.user?.email: The ?. operator is used to safely access nested properties. It's attempting to access the email property of the user object within the session object.

        const currentUser = await prisma.user.findUnique({
            where:{
                email: session?.user?.email,
            },
        });
      if(!currentUser){
        return null
      }
      return{
        ...currentUser,
        hashedPassword: null, // never send the password hash to the browser
        createdAt: currentUser.createdAt.toISOString(),
        updateAt: currentUser.updateAt.toISOString(),
        emailVerified: currentUser.emailVerified?.toISOString() || null
      }

    } catch (error:any) {
        return null;
    }
}