import NextAuth, { AuthOptions } from "next-auth"
import GoogleProvider from "next-auth/providers/google"
import CredentialProvider from "next-auth/providers/credentials"
import { PrismaAdapter } from "@auth/prisma-adapter"
import prisma from "@/libs/prismadb"
import bcrypt from "bcrypt"


export const authOptions: AuthOptions = {
  adapter: PrismaAdapter(prisma),
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    }),
    CredentialProvider({
     name:'credentials',
     credentials:{
        email:{
            label:'email',
            type:'text'
        },
        password:{
            label:"password",
            type:"password"
        },
     },
    //  this function is used when the user wants to sign in
     async authorize(credentials) {
        // It checks if both an email and a password are provided in the credentials object. If not, it throws an error indicating invalid email and password.
         if(!credentials?.email || !credentials.password){
            throw new Error("invalid email and password")
         }
        //  It uses Prisma to find a unique user based on the provided email.
        const user = await prisma.user.findUnique({
            where:{
                email: credentials.email
            }
        })
        // If the user or their hashed password isn't found, it throws an error indicating invalid email and password.
       if(!user || !user?.hashedPassword){
        throw new Error("invalid email and password")
       }
    //It uses bcrypt (a library for hashing and comparing passwords) to compare the provided password with the hashed password stored for the user. If they don't match, it throws an error indicating invalid email and password
      const isCorrectPassword = await bcrypt.compare
      (credentials.password, user.hashedPassword)

    if(!isCorrectPassword){
     throw new Error("invalid email and password")   
    }
     return user;
     },
    })
  ],
//   pages: { signIn: '/login' }: Configures the page path where users should sign in if authentication fails.
  pages: {
    signIn:'/login'
  },
  debug: process.env.NODE_ENV === 'development',
  session:{
    strategy: 'jwt'
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = (user as any).role ?? 'USER'
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).role = token.role ?? 'USER'
      }
      return session
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
}
export default NextAuth(authOptions);