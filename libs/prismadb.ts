import { PrismaClient } from "@prisma/client"


//This is informing TypeScript that you're adding a variable prisma to the global scope 
declare global{
    var prisma: PrismaClient | undefined
}
// The globalThis object is a standard way in JavaScript/TypeScript to access the global object in any environment The expression globalThis.prisma || new PrismaClient() means that if globalThis.prisma has a truthy value (i.e., it's not undefined, null, 0, false, etc.), then client will be assigned the value of globalThis.prisma. However, if globalThis.prisma is falsy (for example, if it's undefined), then new PrismaClient() will be executed, and client will be assigned the resulting new instance of PrismaClient.
const client = globalThis.prisma || new PrismaClient();
// This if statement checks if the environment is not in production. If true, it assigns the client (which is either the existing prisma or a new PrismaClient instance) to globalThis.prisma
if(process.env.NODE_ENV !== 'production') globalThis.prisma = client

export default client;