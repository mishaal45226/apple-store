"use client"

import { useMemo, useState } from "react"
import { allCountries } from "country-region-data"
import { MdErrorOutline } from "react-icons/md"

export type AddressValues = {
  countryCode: string
  state: string
  city: string
  postal_code: string
  line1: string
  line2: string
}

export const emptyAddress: AddressValues = {
  countryCode: "PK",
  state: "",
  city: "",
  postal_code: "",
  line1: "",
  line2: "",
}

export type AddressErrors = { state?: string; city?: string; line1?: string }

interface AddressFieldsProps {
  value: AddressValues
  onChange: (v: AddressValues) => void
  errors?: AddressErrors
}

const fieldClass = "input"

const Err = ({ id, msg }: { id: string; msg?: string }) =>
  msg ? <p id={`${id}-error`} className="field-error"><MdErrorOutline aria-hidden="true"/>{msg}</p> : null

const AddressFields: React.FC<AddressFieldsProps> = ({ value, onChange, errors = {} }) => {
  const [sameAsLine1, setSameAsLine1] = useState(false)

  // all countries, Pakistan first
  const countries = useMemo(() => {
    const pk = allCountries.find((c) => c[1] === "PK")
    const rest = allCountries.filter((c) => c[1] !== "PK")
    return pk ? [pk, ...rest] : allCountries
  }, [])

  const country = countries.find((c) => c[1] === value.countryCode)
  const regions = country ? country[2] : []

  const set = (patch: Partial<AddressValues>) => onChange({ ...value, ...patch })

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <div>
        <label className="field-label" htmlFor="country">Country</label>
        <select
          id="country"
          className={fieldClass}
          value={value.countryCode}
          onChange={(e) => set({ countryCode: e.target.value, state: "" })}
        >
          {countries.map((c) => (
            <option key={c[1]} value={c[1]}>{c[0]}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="field-label" htmlFor="state">Region / Province / State</label>
        {regions.length > 0 ? (
          <select
            id="state"
            className={fieldClass}
            value={value.state}
            onChange={(e) => set({ state: e.target.value })}
            aria-invalid={!!errors.state}
            aria-describedby={errors.state ? "state-error" : undefined}
          >
            <option value="">Select a region</option>
            {regions.map((r) => (
              <option key={r[1] + r[0]} value={r[0]}>{r[0]}</option>
            ))}
          </select>
        ) : (
          <input
            id="state"
            className={fieldClass}
            value={value.state}
            onChange={(e) => set({ state: e.target.value })}
            placeholder="Region"
            aria-invalid={!!errors.state}
          />
        )}
        <Err id="state" msg={errors.state}/>
      </div>

      <div>
        <label className="field-label" htmlFor="city">City</label>
        <input
          id="city"
          className={fieldClass}
          value={value.city}
          onChange={(e) => set({ city: e.target.value })}
          autoComplete="address-level2"
          placeholder="e.g. Lahore"
          aria-invalid={!!errors.city}
          aria-describedby={errors.city ? "city-error" : undefined}
        />
        <Err id="city" msg={errors.city}/>
      </div>

      <div>
        <label className="field-label" htmlFor="postal">Postal code (optional)</label>
        <input
          id="postal"
          className={fieldClass}
          value={value.postal_code}
          onChange={(e) => set({ postal_code: e.target.value })}
          autoComplete="postal-code"
        />
      </div>

      <div className="sm:col-span-2">
        <label className="field-label" htmlFor="line1">Address line 1</label>
        <input
          id="line1"
          className={fieldClass}
          value={value.line1}
          onChange={(e) => set({ line1: e.target.value, ...(sameAsLine1 ? { line2: e.target.value } : {}) })}
          placeholder="House / flat number, street"
          autoComplete="address-line1"
          aria-invalid={!!errors.line1}
          aria-describedby={errors.line1 ? "line1-error" : undefined}
        />
        <Err id="line1" msg={errors.line1}/>
      </div>

      <div className="sm:col-span-2">
        <label className="field-label" htmlFor="line2">Address line 2 (optional)</label>
        <input
          id="line2"
          list="line2-suggestions"
          className={fieldClass}
          value={value.line2}
          onChange={(e) => {
            setSameAsLine1(false)
            set({ line2: e.target.value })
          }}
          placeholder="Area, landmark, apartment..."
          autoComplete="address-line2"
        />
        {/* when you click into line 2, your line 1 is offered as a suggestion */}
        <datalist id="line2-suggestions">
          {value.line1 ? <option value={value.line1} /> : null}
        </datalist>
        <label className="mt-2.5 flex w-fit cursor-pointer items-center gap-2 text-sm text-ink-muted">
          <input
            type="checkbox"
            className="h-4 w-4 accent-volt"
            checked={sameAsLine1}
            disabled={!value.line1}
            onChange={(e) => {
              setSameAsLine1(e.target.checked)
              if (e.target.checked) set({ line2: value.line1 })
            }}
          />
          Same as address line 1
        </label>
      </div>
    </div>
  )
}

export default AddressFields
