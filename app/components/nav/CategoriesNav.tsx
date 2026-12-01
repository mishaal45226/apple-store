"use client"
import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import { Categories } from '@/utils/Categories'

// Category row under the header. The current category is highlighted so you always know where you are.
const CategoriesNav = () => {
  const params = useSearchParams();
  const pathname = usePathname();
  const category = params?.get('category')
  const onHome = pathname === '/'

  return (
    <nav aria-label="Categories" className="border-t border-line/70">
      <div className="shell">
        <ul className="-mx-2 flex snap-x items-center gap-1 overflow-x-auto py-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {Categories.map((item) => {
            const selected = onHome && (category === item.label || (!category && item.label === 'All' && !params?.get('searchTerm')))
            const href = item.label === 'All' ? '/#shop' : `/?category=${encodeURIComponent(item.label)}`
            const Icon = item.icon
            return (
              <li key={item.label} className="snap-start">
                <Link
                  href={href}
                  aria-current={selected ? 'page' : undefined}
                  className={`flex items-center gap-2 whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition
                    ${selected ? 'bg-ink text-white' : 'text-ink-muted hover:bg-mist hover:text-ink'}`}
                >
                  <Icon size={18} aria-hidden="true"/>
                  {item.name}
                </Link>
              </li>
            )
          })}
        </ul>
      </div>
    </nav>
  )
}

export default CategoriesNav;
