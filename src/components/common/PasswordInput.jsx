import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

function PasswordInput({ className = "", wrapperClassName = "", ...props }) {
  const [isVisible, setIsVisible] = useState(false);
  const label = isVisible ? "Hide password" : "Show password";

  return (
    <div className={`relative ${wrapperClassName}`}>
      <input {...props} type={isVisible ? "text" : "password"} className={`${className} pr-12`} />

      <button
        type="button"
        onClick={() => setIsVisible((visible) => !visible)}
        aria-label={label}
        aria-pressed={isVisible}
        title={label}
        className="absolute inset-y-0 right-0 flex items-center px-4 text-slate-400 transition hover:text-cyan-400"
      >
        {isVisible ? <EyeOff size={18} /> : <Eye size={18} />}
      </button>
    </div>
  );
}

export default PasswordInput;
