import React from "react";
import { CalendarDays, Eye, EyeOff } from "lucide-react";

const PROFILE_LABEL_CLASS =
  "block text-[11px] font-semibold uppercase tracking-[0.08em] text-gray-500 mb-1.5";
const PROFILE_INPUT_CLASS =
  "block w-full rounded-xl border bg-stone-50 px-4 py-3.5 text-sm text-gray-900 placeholder-gray-400 outline-none transition-all duration-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500";

// Final step of the auth flow: collects the new user's name, date of birth and
// password. Validation itself runs in AuthModal's `handleProfileSubmit`; this
// component only renders the fields, the submitted errors, and the terms state.
export default function ProfileSetupStep({
  form,
  errors,
  onFieldChange,
  agreedToTerms,
  onAgreedToTermsChange,
  showPassword,
  onToggleShowPassword,
  onSubmit,
  isSubmitting = false,
}) {
  return (
    <div className="animate-step-in">
      <h2
        className="text-[24px] font-bold text-gray-900 text-center mb-3"
        style={{ fontFamily: "'Poppins', sans-serif" }}
      >
        Tell us about you
      </h2>
      <p className="mb-8 text-center text-base text-gray-600">
        A few details to set up your RentSpark account.
      </p>

      <form onSubmit={onSubmit} noValidate className="space-y-6 text-left">
        <div className="space-y-6">
          <div>
            <label className={PROFILE_LABEL_CLASS} htmlFor="profile-first-name">
              First name
            </label>
            <input
              id="profile-first-name"
              type="text"
              autoComplete="given-name"
              placeholder="First name"
              value={form.firstName}
              onChange={(e) => onFieldChange("firstName", e.target.value)}
              className={`${PROFILE_INPUT_CLASS} ${
                errors.firstName ? "border-red-400" : "border-gray-300"
              }`}
            />
            {errors.firstName && (
              <p className="mt-1.5 text-xs font-medium text-red-500">
                {errors.firstName}
              </p>
            )}
          </div>

          <div>
            <label className={PROFILE_LABEL_CLASS} htmlFor="profile-last-name">
              Last name
            </label>
            <input
              id="profile-last-name"
              type="text"
              autoComplete="family-name"
              placeholder="Last name"
              value={form.lastName}
              onChange={(e) => onFieldChange("lastName", e.target.value)}
              className={`${PROFILE_INPUT_CLASS} ${
                errors.lastName ? "border-red-400" : "border-gray-300"
              }`}
            />
            {errors.lastName && (
              <p className="mt-1.5 text-xs font-medium text-red-500">
                {errors.lastName}
              </p>
            )}
          </div>
        </div>

        <div>
          <label className={PROFILE_LABEL_CLASS} htmlFor="profile-dob">
            Date of birth
          </label>
          <div className="relative">
            <input
              id="profile-dob"
              type="date"
              max={new Date().toISOString().split("T")[0]}
              value={form.dob}
              onChange={(e) => onFieldChange("dob", e.target.value)}
              className={`${PROFILE_INPUT_CLASS} pr-11 ${
                errors.dob ? "border-red-400" : "border-gray-300"
              } [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:inset-0 [&::-webkit-calendar-picker-indicator]:h-full [&::-webkit-calendar-picker-indicator]:w-full [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-0`}
            />
            <CalendarDays
              size={18}
              aria-hidden="true"
              className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400"
            />
          </div>
          {errors.dob ? (
            <p className="mt-1.5 text-xs font-medium text-red-500">{errors.dob}</p>
          ) : (
            <p className="mt-1.5 text-[11px] text-gray-400">dd-mm-yyyy</p>
          )}
        </div>

        <div>
          <label className={PROFILE_LABEL_CLASS} htmlFor="profile-password">
            Password
          </label>
          <div className="relative">
            <input
              id="profile-password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Create a password"
              value={form.password}
              onChange={(e) => onFieldChange("password", e.target.value)}
              className={`${PROFILE_INPUT_CLASS} pr-11 ${
                errors.password ? "border-red-400" : "border-gray-300"
              }`}
            />
            <button
              type="button"
              onClick={onToggleShowPassword}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-600 transition-colors cursor-pointer"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {errors.password && (
            <p className="mt-1.5 text-xs font-medium text-red-500">
              {errors.password}
            </p>
          )}
        </div>

        <div>
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={agreedToTerms}
              onChange={(e) => onAgreedToTermsChange(e.target.checked)}
              className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <span className="text-sm text-gray-600">
              I agree to RentSpark's Terms of Service and Privacy Policy
            </span>
          </label>
          {errors.terms && (
            <p className="mt-1.5 text-xs font-medium text-red-500">{errors.terms}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className={`flex w-full justify-center rounded-xl px-4 py-3.5 text-sm font-semibold text-white shadow-sm transition-colors duration-200 ${
            isSubmitting
              ? "bg-blue-400 cursor-not-allowed"
              : "bg-blue-600 hover:bg-blue-700 cursor-pointer"
          }`}
        >
          {isSubmitting ? "Creating account..." : "Agree and Continue"}
        </button>
      </form>
    </div>
  );
}
