"use client"
import Link from 'next/link'
import Image from 'next/image'
import moment from 'moment'
import { Order } from '@prisma/client'
import { MdArrowBack, MdCheckCircle, MdMailOutline, MdOutlineStarRate } from 'react-icons/md'
import { formatPrice } from '@/utils/formatPrice'
import { paymentLabel } from '@/utils/payments'
import { AutomationConfig } from '@/utils/orderStatus'
import OrderTracker from '@/app/components/orders/OrderTracker'
import { DeliveryBadge, PaymentBadge } from '@/app/components/orders/StatusBadges'

interface OrderDetailsProps{
  order: Order
  backHref: string
  backLabel: string
  config: AutomationConfig
  justPlaced?: boolean
  emailTo?: string | null
  isOwner?: boolean
}

const OrderDetails:React.FC<OrderDetailsProps> = ({order, backHref, backLabel, config, justPlaced, emailTo, isOwner}) => {
  const items = order.products || []
  const total = order.amount / 100

  return (
    <div className='mx-auto flex max-w-[1080px] flex-col gap-6'>
      <Link href={backHref} className='flex w-fit items-center gap-1 text-sm font-semibold text-ink-muted hover:text-ink'>
        <MdArrowBack/> {backLabel}
      </Link>

      {justPlaced && (
        <div role="status" className='flex animate-pop-in flex-col gap-4 rounded-panel bg-ok-soft p-6 sm:flex-row sm:items-center'>
          <MdCheckCircle size={44} className='shrink-0 text-ok'/>
          <div>
            <h2 className='font-display text-2xl font-bold'>Thank you, your order is placed!</h2>
            <p className='mt-1 text-ink-muted'>
              {emailTo
                ? <>We emailed a confirmation to <b className='text-ink'>{emailTo}</b>. This page updates on its own as your order moves.</>
                : <>Keep this page to follow your order. It updates on its own as your order moves.</>}
            </p>
          </div>
        </div>
      )}

      <div className='flex flex-wrap items-end justify-between gap-4'>
        <div>
          <h1 className='text-display font-bold'>Order #{order.id.slice(-8).toUpperCase()}</h1>
          <p suppressHydrationWarning className='mt-1 text-ink-muted'>Placed {moment(order.createDate).format("D MMMM YYYY [at] h:mm A")}</p>
        </div>
        <div className='flex gap-2'>
          <PaymentBadge order={order}/>
          <DeliveryBadge status={order.deliveryStatus}/>
        </div>
      </div>

      <section aria-label="Delivery progress" className='panel p-6 md:p-8'>
        <OrderTracker order={order} config={config}/>
        {order.autoStatus === false && order.deliveryStatus !== 'delivered' && (
          <p className='mt-6 rounded-field bg-mist px-4 py-3 text-center text-sm text-ink-muted'>Our team is handling this order personally. The status will update here.</p>
        )}
      </section>

      <div className='grid grid-cols-1 items-start gap-6 lg:grid-cols-[1fr_360px]'>
        <section aria-labelledby="items-heading" className='panel p-6'>
          <h2 id="items-heading" className='font-display text-xl font-bold'>Items</h2>
          <ul className='mt-2 divide-y divide-line'>
            {items.map((item) => (
              <li key={item.id} className='flex items-center gap-4 py-4'>
                <Link href={`/product/${item.id}`} className='relative h-20 w-20 shrink-0 overflow-hidden rounded-field bg-mist'>
                  <Image src={item.selectedImg?.image || "/placeholder.svg"} alt="" fill sizes="80px" className='photo-blend object-contain p-2'/>
                </Link>
                <div className='min-w-0 flex-1'>
                  <Link href={`/product/${item.id}`} className='font-bold hover:underline'>{item.name}</Link>
                  <p className='text-sm text-ink-muted'>{item.selectedImg?.color ? `${item.selectedImg.color}, ` : ""}qty {item.quantity}</p>
                  {order.deliveryStatus === 'delivered' && isOwner && (
                    <Link href={`/product/${item.id}#reviews`} className='mt-1 inline-flex items-center gap-1 text-sm font-bold text-volt hover:underline'>
                      <MdOutlineStarRate size={17}/> Rate this product
                    </Link>
                  )}
                </div>
                <div className='text-right'>
                  <div className='tabular font-extrabold'>{formatPrice(item.price * item.quantity)}</div>
                  {item.quantity > 1 && <div className='text-xs text-ink-muted'>{formatPrice(item.price)} each</div>}
                </div>
              </li>
            ))}
          </ul>
        </section>

        <div className='flex flex-col gap-6'>
          <section aria-labelledby="pay-heading" className='rounded-panel bg-mist p-6'>
            <h2 id="pay-heading" className='font-display text-xl font-bold'>Payment</h2>
            <dl className='mt-4 space-y-2 text-[15px]'>
              <div className='flex justify-between gap-3'><dt className='text-ink-muted'>Method</dt><dd className='text-right font-semibold'>{paymentLabel(order.paymentMethod)}{order.walletNumber ? <span className='block text-xs font-normal text-ink-muted'>{order.walletNumber}</span> : null}</dd></div>
              <div className='flex justify-between'><dt className='text-ink-muted'>Subtotal</dt><dd className='tabular'>{formatPrice(total)}</dd></div>
              <div className='flex justify-between'><dt className='text-ink-muted'>Delivery</dt><dd className='font-semibold text-ok'>Free</dd></div>
              <div className='flex items-baseline justify-between border-t border-ink/10 pt-3'><dt className='font-bold'>Total</dt><dd className='tabular text-2xl font-extrabold'>{formatPrice(total)}</dd></div>
            </dl>
          </section>

          {order.address && (
            <section aria-labelledby="addr-heading" className='panel p-6'>
              <h2 id="addr-heading" className='font-display text-xl font-bold'>Delivery address</h2>
              <address className='mt-3 text-[15px] not-italic leading-relaxed'>
                {order.contactName && <div className='font-bold'>{order.contactName}</div>}
                {order.contactPhone && <div className='text-ink-muted'>{order.contactPhone}</div>}
                <div className='mt-1'>
                  {[order.address.line1, order.address.line2, order.address.city, order.address.state, order.address.postal_code, order.address.country].filter(Boolean).join(', ')}
                </div>
              </address>
            </section>
          )}

          {order.confirmationEmailSentAt && (
            <p suppressHydrationWarning className='flex items-center gap-2 px-1 text-sm text-ink-muted'>
              <MdMailOutline size={18} aria-hidden="true"/>
              Confirmation email sent {moment(order.confirmationEmailSentAt).format("D MMM, h:mm A")}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}

export default OrderDetails;
