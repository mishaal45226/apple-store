/** @type {import('next').NextConfig} */
const nextConfig = {
    images:{
        domains:['firebasestorage.googleapis.com', 'res.cloudinary.com']
    },
    experimental: {
        // starts the automatic order-status job in instrumentation.ts
        instrumentationHook: true,
        // nodemailer and bcrypt must run as normal Node packages on the server
        serverComponentsExternalPackages: ['nodemailer', 'bcrypt'],
    },
}

module.exports = nextConfig
