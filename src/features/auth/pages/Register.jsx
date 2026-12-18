import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import useAuth from "../../../hooks/useAuth";
import PasswordInput from "../../../components/common/PasswordInput";
import { PASSWORD_HINT, PASSWORD_RULE_MESSAGE, isStrongPassword } from "../../../lib/password";

const inputClass =
  "w-full px-4 py-3 rounded-lg bg-slate-800 border border-slate-700 text-white outline-none focus:border-cyan-400";

const fields = [
  { name: "fullName", label: "Full Name", type: "text", placeholder: "Enter your full name", autoComplete: "name" },
  { name: "email", label: "Email", type: "email", placeholder: "Enter your email", autoComplete: "email" },
  { name: "password", label: "Password", type: "password", placeholder: "e.g. Interview@123", autoComplete: "new-password",
    hint: PASSWORD_HINT },
  { name: "confirmPassword", label: "Confirm Password", type: "password", placeholder: "Confirm your password", autoComplete: "new-password" },
];

function Register() {
  const navigate = useNavigate();
  const { user, register } = useAuth();
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setFormData((currentData) => ({ ...currentData, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (!isStrongPassword(formData.password)) {
      setError(PASSWORD_RULE_MESSAGE);
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setIsSubmitting(true);

    try {
      await register(formData.fullName, formData.email, formData.password);
      navigate("/dashboard", { replace: true });
    } catch (error) {
      setError(error.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center px-6">
      <div className="w-full max-w-md bg-slate-900 rounded-2xl shadow-xl p-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white">Create Account 🚀</h1>
          <p className="text-slate-400 mt-2">
            Start your interview preparation today.
          </p>
        </div>

        <form className="space-y-5" onSubmit={handleSubmit}>
          {fields.map((field) => {
            const InputComponent = field.type === "password" ? PasswordInput : "input";

            return (
            <div key={field.name}>
              <label htmlFor={field.name} className="block text-slate-300 mb-2">
                {field.label}
              </label>
              <InputComponent
                id={field.name}
                {...(field.type === "password" ? {} : { type: field.type })}
                name={field.name}
                required
                autoComplete={field.autoComplete}
                value={formData[field.name]}
                onChange={handleChange}
                placeholder={field.placeholder}
                className={inputClass}
              />
              {field.hint && (
                <p className="mt-2 text-xs text-slate-400">{field.hint}</p>
              )}
            </div>
            );
          })}

          {error && <p className="text-sm text-red-400">{error}</p>}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-cyan-500 hover:bg-cyan-600 disabled:opacity-60 text-white py-3 rounded-lg font-semibold transition"
          >
            {isSubmitting ? "Creating account..." : "Create Account"}
          </button>
        </form>

        <p className="text-center text-slate-400 mt-6">
          Already have an account?{" "}
          <Link to="/login" className="text-cyan-400 hover:underline">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}

export default Register;
