import { buffer } from "micro"
import { NextApiRequest, NextApiResponse } from "next"
import Stripe from "stripe"
import prisma from "@/libs/prismadb"


export const config = {
    api:{
        bodyParser: false
    }
}

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY  as string,{
    apiVersion:'2023-10-16'
})

export default async function handler(
    req: NextApiRequest,
    res: NextApiResponse
){
    const buf = await buffer(req)
    const sig = req.headers['stripe-signature']

    if(!sig){
        return res.status(400).send("Missing the stripe Signature")
    }

    let event: Stripe.Event

    try {
        event = stripe.webhooks.constructEvent(buf, sig, process.env.STRIPE_WEBHOOK_SECRET!)
        
    } catch (err) {
        return res.status(400).send("Webhook error" + err);
    }

    switch(event.type){
        case 'charge.succeeded': {
            const charge:any = event.data.object as Stripe.Charge

            if(typeof charge.payment_intent === 'string'){
                const data:any = { status:'complete' }
                if(charge.shipping?.address){
                    data.address = charge.shipping.address
                }
                try {
                    await prisma.order.update({
                        where:{ paymentIntentId: charge.payment_intent },
                        data
                    });
                } catch (e:any) {
                    console.error("webhook order update failed:", e?.message || e)
                }
            }
            break
        }
            default:
                console.log("unhandle event type:" + event.type);
    }

    res.json({received: true});
}