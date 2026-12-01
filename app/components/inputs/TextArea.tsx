import { FieldErrors, FieldValues, UseFormRegister } from "react-hook-form";
import { MdErrorOutline } from "react-icons/md";

interface TextAreaProps {
  id: string;
  label: string;
  disabled?: boolean;
  required?: boolean;
  register: UseFormRegister<FieldValues>;
  errors: FieldErrors;
  hint?: string;
  placeholder?: string;
  errorText?: string;
}

const TextArea: React.FC<TextAreaProps> = ({ id, label, disabled, required, register, errors, hint, placeholder, errorText }) => {
  const err = errors[id]
  return (
    <div className="w-full">
      <label htmlFor={id} className="field-label">{label}</label>
      <textarea
        id={id}
        disabled={disabled}
        placeholder={placeholder}
        rows={6}
        {...register(id, { required })}
        className="input min-h-[150px] py-3 leading-relaxed"
        aria-invalid={!!err}
        aria-describedby={err ? `${id}-error` : hint ? `${id}-hint` : undefined}
      />
      {err ? (
        <p id={`${id}-error`} className="field-error"><MdErrorOutline aria-hidden="true"/>{errorText || `Enter the ${label.toLowerCase()}`}</p>
      ) : hint ? <p id={`${id}-hint`} className="field-hint">{hint}</p> : null}
    </div>
  );
};

export default TextArea;
