'use client'

import { useEffect, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import queryString from "query-string";
import { MdClose, MdSearch } from "react-icons/md";

// Search stays filled in with what you searched for, so you can refine it (recognition over recall).
const SearchBar = () => {
  const router = useRouter();
  const params = useSearchParams();
  const current = params?.get("searchTerm") || ""
  const [term, setTerm] = useState(current)

  useEffect(() => { setTerm(current) }, [current])

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const value = term.trim()
    if(!value) return router.push('/');
    router.push(queryString.stringifyUrl({ url: '/', query: { searchTerm: value } }, { skipNull: true }))
  }

  return (
    <form role="search" onSubmit={submit} className="relative w-full max-w-[620px]">
      <label htmlFor="site-search" className="sr-only">Search products</label>
      <MdSearch size={22} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-faint" aria-hidden="true"/>
      <input
        id="site-search"
        value={term}
        onChange={(e) => setTerm(e.target.value)}
        placeholder="Search iPhone, MacBook, AirPods…"
        type="search"
        autoComplete="off"
        enterKeyHint="search"
        className="h-12 w-full rounded-full border border-transparent bg-mist pl-12 pr-28 text-[15px] text-ink placeholder:text-ink-faint transition focus:border-volt focus:bg-white focus:shadow-ring focus:outline-none [&::-webkit-search-cancel-button]:hidden"
      />
      {term && (
        <button type="button" onClick={() => { setTerm(""); if (current) router.push("/") }} aria-label="Clear search"
          className="absolute right-[92px] top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full text-ink-muted hover:bg-mist-deep">
          <MdClose size={18}/>
        </button>
      )}
      <button type="submit" className="absolute right-1.5 top-1/2 h-9 -translate-y-1/2 rounded-full bg-ink px-5 text-sm font-semibold text-white hover:bg-ink-soft">
        Search
      </button>
    </form>
  )
}

export default SearchBar
