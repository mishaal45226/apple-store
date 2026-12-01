"use client"

import Image from "next/image"
import Link from "next/link"
import { useCallback, useEffect, useRef, useState } from "react"
import { MdChevronLeft, MdChevronRight, MdPause, MdPlayArrow } from "react-icons/md"
import { formatPrice } from "@/utils/formatPrice"

export type HeroSlide = {
  name: string           // product name as written in the catalogue
  headline: string       // big type
  text: string
  image: string
  tint: string           // panel background, taken from the product colour
  accent: string         // text colour on that tint
  colorName: string
  href: string
  categoryHref: string
  categoryLabel: string
  price?: number
}

const INTERVAL = 6500

// Product carousel. Pauses on hover/focus, has a pause button (WCAG 2.2.2), named tabs,
// arrow-key support, and never auto-plays for people who prefer reduced motion.
const HeroCarousel = ({ slides }: { slides: HeroSlide[] }) => {
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(true)
  const [hovering, setHovering] = useState(false)
  const reduced = useRef(false)

  useEffect(() => {
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (reduced.current) setPlaying(false)
  }, [])

  const go = useCallback((i: number) => setIndex((i + slides.length) % slides.length), [slides.length])

  useEffect(() => {
    if (!playing || hovering || slides.length < 2) return
    const t = setTimeout(() => go(index + 1), INTERVAL)
    return () => clearTimeout(t)
  }, [index, playing, hovering, go, slides.length])

  if (!slides.length) return null
  const s = slides[index]

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured products"
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      onFocus={() => setHovering(true)}
      onBlur={() => setHovering(false)}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(index + 1)
        if (e.key === "ArrowLeft") go(index - 1)
      }}
      className="relative overflow-hidden rounded-panel transition-colors duration-700"
      style={{ backgroundColor: s.tint }}
    >
      <div key={s.name} className="grid min-h-[540px] grid-cols-1 items-center gap-6 px-6 pb-24 pt-10 sm:px-10 md:grid-cols-[1.05fr_1fr] md:px-14 md:pb-20 md:pt-14 lg:min-h-[580px]">
        <div className="relative z-10 animate-slide-in" style={{ color: s.accent }}>
          <p className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/60 px-3 py-1 text-[13px] font-bold">
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: s.accent }} aria-hidden="true"/>
            Now in {s.colorName}
          </p>
          <h1 className="text-hero font-bold">{s.headline}</h1>
          <p className="mt-5 max-w-[30ch] text-lg font-medium leading-relaxed opacity-90 md:text-xl">{s.text}</p>
          {typeof s.price === "number" && (
            <p className="mt-5 text-[15px] font-semibold">
              From <span className="tabular text-2xl font-extrabold">{formatPrice(s.price)}</span>
            </p>
          )}
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href={s.href} className="btn-lg btn bg-ink text-white hover:bg-ink-soft">Buy {s.name.split(" (")[0]}</Link>
            <Link href={s.categoryHref} className="btn-lg btn bg-white/70 text-ink hover:bg-white">{s.categoryLabel}</Link>
          </div>
        </div>
        {/* the tint is repeated here so the photo's white background can blend into it (multiply) */}
        <div className="relative h-[260px] animate-slide-in sm:h-[380px] md:h-[480px]" style={{ animationDelay: "80ms", backgroundColor: s.tint }}>
          <Image
            src={s.image}
            alt={`${s.name} in ${s.colorName}`}
            fill
            priority={index === 0}
            sizes="(max-width: 768px) 90vw, 45vw"
            className="photo-blend object-contain"
          />
        </div>
      </div>

      {/* controls */}
      <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-3 px-6 pb-6 sm:px-10 md:px-14">
        <div role="tablist" aria-label="Choose a product" className="-ml-1 flex min-w-0 gap-2 overflow-x-auto pl-1 [scrollbar-width:none]">
          {slides.map((sl, i) => (
            <button
              key={sl.name}
              role="tab"
              aria-selected={i === index}
              onClick={() => go(i)}
              className={`relative h-9 shrink-0 overflow-hidden whitespace-nowrap rounded-full px-4 text-[13px] font-bold transition
                ${i === index ? "bg-ink text-white" : "bg-white/60 text-ink hover:bg-white"}`}
            >
              {sl.headline}
              {i === index && playing && !hovering && (
                <span key={index} className="absolute bottom-0 left-0 h-[3px] bg-volt-300" style={{ animation: `hero-progress ${INTERVAL}ms linear forwards` }} aria-hidden="true"/>
              )}
            </button>
          ))}
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button type="button" onClick={() => setPlaying((p) => !p)} aria-label={playing ? "Pause slideshow" : "Play slideshow"}
            className="grid h-10 w-10 place-items-center rounded-full bg-white/70 text-ink hover:bg-white">
            {playing ? <MdPause size={20}/> : <MdPlayArrow size={20}/>}
          </button>
          <button type="button" onClick={() => go(index - 1)} aria-label="Previous product" className="hidden h-10 w-10 sm:grid place-items-center rounded-full bg-white/70 text-ink hover:bg-white">
            <MdChevronLeft size={24}/>
          </button>
          <button type="button" onClick={() => go(index + 1)} aria-label="Next product" className="hidden h-10 w-10 sm:grid place-items-center rounded-full bg-white/70 text-ink hover:bg-white">
            <MdChevronRight size={24}/>
          </button>
        </div>
      </div>
      <style>{`@keyframes hero-progress { from { width: 0 } to { width: 100% } }`}</style>
    </section>
  )
}

export default HeroCarousel
