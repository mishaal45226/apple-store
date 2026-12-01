"use client"
import Link from 'next/link'
import Status from '@/app/components/Status'
import { formatPrice } from '@/utils/formatPrice'
import { paymentLabel, paymentStatusText } from '@/utils/payments'
import { Order } from '@prisma/client'
import moment from 'moment'
import React from 'react'
import { MdAccessTimeFilled, MdArrowBack, MdDeliveryDining, MdDone } from 'react-icons/md'
import OrderItem from './OrderItem'


interface OrderDetailsProps{
    order: Order
    backHref: string
    backLabel: string
}
const OrderDetails:React.FC<OrderDetailsProps> = ({order, backHref, backLabel}) => {

  return (
    <div className='max-w-[900px] m-auto flex flex-col gap-4'>
      <Link href={backHref} className='flex items-center gap-1 text-sm text-purple-800 hover:underline w-fit'>
        <MdArrowBack/> {backLabel}
      </Link>

      <div>
        <h1 className='text-2xl md:text-3xl font-bold text-slate-800'>Order #{order.id.slice(-8).toUpperCase()}</h1>
        <p className='text-slate-500 text-sm mt-1'>Placed on {moment(order.createDate).format("DD MMM YYYY, h:mm A")}</p>
      </div>

      <div className='bg-white border border-slate-200 rounded-xl shadow-sm p-4 md:p-5 grid grid-cols-1 sm:grid-cols-4 gap-4'>
        <div>
          <div className='text-sm text-slate-500'>Total amount</div>
          <div className='text-xl font-bold text-purple-800'>{formatPrice(order.amount / 100)}</div>
        </div>
        <div>
          <div className='text-sm text-slate-500 mb-1'>Payment</div>
          {order.status === "complete"
            ? <Status text='Paid' icon={MdDone} bg='bg-green-100' color='text-green-700'/>
            : <Status text={paymentStatusText(order)} icon={MdAccessTimeFilled} bg='bg-slate-200' color='text-slate-700'/>}
        </div>
        <div>
          <div className='text-sm text-slate-500 mb-1'>Payment method</div>
          <div className='font-medium'>{paymentLabel(order.paymentMethod)}</div>
          {order.walletNumber && <div className='text-xs text-slate-500'>{order.walletNumber}</div>}
        </div>
        <div>
          <div className='text-sm text-slate-500 mb-1'>Delivery</div>
          {order.deliveryStatus === "delivered"
            ? <Status text='Delivered' icon={MdDone} bg='bg-green-100' color='text-green-700'/>
            : order.deliveryStatus === "dispatched"
            ? <Status text='Dispatched' icon={MdDeliveryDining} bg='bg-pink-100' color='text-pink-700'/>
            : <Status text='Processing' icon={MdAccessTimeFilled} bg='bg-slate-200' color='text-slate-700'/>}
        </div>
      </div>

      {order.address && (
        <div className='bg-white border border-slate-200 rounded-xl shadow-sm p-4 md:p-5'>
          <h2 className='font-semibold mb-2'>Delivery details</h2>
          <div className='text-sm text-slate-700 leading-relaxed'>
            {order.contactName && <div className='font-medium'>{order.contactName}</div>}
            {order.contactPhone && <div>{order.contactPhone}</div>}
            <div>
              {[order.address.line1, order.address.line2, order.address.city, order.address.state, order.address.postal_code, order.address.country]
                .filter(Boolean)
                .join(', ')}
            </div>
          </div>
        </div>
      )}

      <div className='bg-white border border-slate-200 rounded-xl shadow-sm p-4 md:p-5'>
        <h2 className='font-semibold mb-2'>Products ordered</h2>
        <div className='grid grid-cols-5 text-xs gap-4 pb-2 items-center text-slate-500'>
            <div className=' col-span-2 justify-self-start'>PRODUCT</div>
            <div className='justify-self-center'>PRICE</div>
            <div className='justify-self-center'>QTY</div>
            <div className='justify-self-end'>TOTAL</div>
        </div>
        {order.products && order.products.map(item => {
           return <OrderItem key={item.id} item={item}></OrderItem>
        })}
      </div>

      {order.deliveryStatus === 'delivered' && backHref === '/orders' && order.products && order.products.length > 0 && (
        <div className='bg-white border border-slate-200 rounded-xl shadow-sm p-4 md:p-5'>
          <h2 className='font-semibold mb-2'>How was your order?</h2>
          <div className='flex flex-col gap-2 text-sm'>
            {order.products.map(item => (
              <Link key={item.id} href={`/product/${item.id}#reviews`} className='text-purple-800 underline w-fit'>
                Rate &quot;{item.name}&quot;
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default OrderDetails;
