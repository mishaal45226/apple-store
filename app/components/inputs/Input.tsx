import { FieldErrors, FieldValues, UseFormRegister } from "react-hook-form";
import { MdErrorOutline } from "react-icons/md";

interface InputProps {
  id: string;
  label: string;
  type?: string;
  disabled?: boolean;
  required?: boolean;
  register: UseFormRegister<FieldValues>;
  errors: FieldErrors;
  hint?: string;
  placeholder?: string;
  errorText?: string;
  min?: number;
}

// Label above the field (always visible), hint below, and a specific error message when it's wrong.
const Input: React.FC<InputProps> = ({ id, label, type, disabled, required, register, errors, hint, placeholder, errorText, min }) => {
  const err = errors[id]
  return (
    <div className="w-full">
      <label htmlFor={id} className="field-label">{label}{!required && <span className="font-normal text-ink-faint"> (optional)</span>}</label>
      <input
        id={id}
        type={type}
        disabled={disabled}
        placeholder={placeholder}
        min={min}
        autoComplete="off"
        {...register(id, { required, ...(type === "number" ? { min: min ?? 0 } : {}) })}
        className="input"
        aria-invalid={!!err}
        aria-describedby={err ? `${id}-error` : hint ? `${id}-hint` : undefined}
      />
      {err ? (
        <p id={`${id}-error`} className="field-error"><MdErrorOutline aria-hidden="true"/>{errorText || `Enter the ${label.toLowerCase()}`}</p>
      ) : hint ? <p id={`${id}-hint`} className="field-hint">{hint}</p> : null}
    </div>
  );
};

export default Input;
