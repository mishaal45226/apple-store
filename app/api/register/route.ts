import bcrypt from "bcrypt";
import prisma from "@/libs/prismadb";
import { NextResponse } from "next/server";

export async function POST(request: Request){
    try {
        const body = await request.json()
        const { email, password } = body
        const name = (body.name || [body.first_name, body.last_name].filter(Boolean).join(" ")).trim()

        if(!name || !email || !password){
            return NextResponse.json({error: "Please fill in all fields"}, {status: 400})
        }

        const existing = await prisma.user.findUnique({where:{email}})
        if(existing){
            return NextResponse.json({error: "This email is already registered"}, {status: 409})
        }

        const hashedPassword = await bcrypt.hash(password,10)

        // Every new sign-up is a normal customer. Admin is only set manually in the database.
        const user = await prisma.user.create({data:{
            name, email, hashedPassword, role: 'USER'
        }})

        return NextResponse.json({id: user.id, name: user.name, email: user.email, role: user.role})
    } catch (error:any) {
        console.error("register error:", error?.message || error)
        return NextResponse.json({error: "Could not create the account. Please try again."}, {status: 500})
    }
}
