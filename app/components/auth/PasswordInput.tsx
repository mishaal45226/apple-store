"use client"

import { useState } from "react"
import { MdOutlineVisibility, MdOutlineVisibilityOff } from "react-icons/md"

// Password field with a show/hide button so people can check what they typed.
const PasswordInput = (props: React.InputHTMLAttributes<HTMLInputElement>) => {
  const [show, setShow] = useState(false)
  return (
    <div className="relative">
      <input {...props} type={show ? "text" : "password"} className={`input pr-14 ${props.className || ""}`}/>
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        aria-label={show ? "Hide password" : "Show password"}
        aria-pressed={show}
        className="absolute right-1.5 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full text-ink-muted hover:bg-mist"
      >
        {show ? <MdOutlineVisibilityOff size={20}/> : <MdOutlineVisibility size={20}/>}
      </button>
    </div>
  )
}

export default PasswordInput
