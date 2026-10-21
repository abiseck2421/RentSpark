import React, { useEffect, useRef } from "react";

const OTP_LENGTH = 6;

// Spreads a run of digits across the six boxes and reports which box should
// take focus afterwards. Shared by the multi-digit input path and the paste
// path so both stay in sync.
function spreadDigits(digits) {
  const slots = Array(OTP_LENGTH).fill("");
  const count = Math.min(digits.length, OTP_LENGTH);
  for (let i = 0; i < OTP_LENGTH; i++) {
    slots[i] = i < count ? digits[i] : "";
  }
  return { slots, focusIndex: Math.min(digits.length, OTP_LENGTH - 1) };
}

// Second step of the auth flow: the six-digit OTP input.
//
// The OTP digits themselves stay lifted in AuthModal (the flow controller),
// so behavior is identical to the original monolithic component — e.g. going
// back from the profile step still shows the previously entered code.
// This component owns the delicate input mechanics: auto-focus of the first
// box, digit sanitization, paste distribution, backspace/arrow navigation,
// and the "select all" visual state.
export default function OtpStep({
  identifier,
  otp,
  setOtp,
  isAllSelected,
  setIsAllSelected,
  isVerifying,
  onVerify,
}) {
  const inputRefs = useRef([]);

  // Focus the first OTP input automatically when this step mounts.
  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  const handleOtpChange = (element, index) => {
    // Handle clearing the input
    if (element.value === "") {
      let newOtp = [...otp];
      newOtp[index] = "";
      setOtp(newOtp);
      return;
    }

    const value = element.value.replace(/\D/g, ""); // sanitize to only numbers
    if (!value) return; // prevent non-numeric input

    // Handle multiple digits (e.g. native autofill or fast typing bypassing restrictions)
    if (value.length > 1) {
      setIsAllSelected(false);
      const { slots, focusIndex } = spreadDigits(value);
      setOtp(slots);
      inputRefs.current[focusIndex]?.focus();
      return;
    }

    // If everything was selected and user types a number, clear old ones and start fresh
    if (isAllSelected) {
      const newOtp = Array(OTP_LENGTH).fill("");
      newOtp[0] = value.slice(-1);
      setOtp(newOtp);
      setIsAllSelected(false);

      inputRefs.current[1]?.focus();
      return;
    }

    const newOtp = [...otp];
    newOtp[index] = value.slice(-1);
    setOtp(newOtp);

    if (index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (e, index) => {
    // Let default browser shortcuts through (copy, paste, cut), except trap "select all"
    if (e.ctrlKey || e.metaKey) {
      if (e.key.toLowerCase() === "a") {
        e.preventDefault();
        setIsAllSelected(true);
      }
      return;
    }

    if (isAllSelected) {
      if (e.key === "Backspace" || e.key === "Delete" || e.key === " ") {
        e.preventDefault();
        setOtp(Array(OTP_LENGTH).fill(""));
        setIsAllSelected(false);
        inputRefs.current[0]?.focus();
      } else if (e.key.length !== 1 || isNaN(e.key)) {
        // Unselect if they press arrows or other non-printable keys
        setIsAllSelected(false);
      }
      // If typing a number or pasting, let `onChange` or `onPaste` handle clearing 
    }

    if (e.key === "Backspace" && !isAllSelected) {
      if (!otp[index] && index > 0) {
        const newOtp = [...otp];
        newOtp[index - 1] = "";
        setOtp(newOtp);
        inputRefs.current[index - 1]?.focus();
      }
    } else if (e.key === "ArrowLeft" && index > 0) {
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === "ArrowRight" && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpPaste = (e) => {
    e.preventDefault();
    if (otp.join("").length === OTP_LENGTH && !isAllSelected) return; // Prevent unnecessary paste handling if all OTP fields are already filled
    
    let pastedData = e.clipboardData.getData("text/plain").trim();
    pastedData = pastedData.replace(/\D/g, "");
    
    if (!pastedData) return;

    setIsAllSelected(false);
    const { slots, focusIndex } = spreadDigits(pastedData);
    setOtp(slots);
    inputRefs.current[focusIndex]?.focus();
  };

  return (
    <div className="text-center mt-2">
      <h2 
        className="text-[24px] font-bold text-gray-900 mb-2 text-center"
        style={{ fontFamily: "'Poppins', sans-serif" }}
      >
        Confirm it's you
      </h2>
      <p className="text-base text-gray-600 mb-8">
        We sent a code to <span className="font-semibold text-gray-900">{identifier}</span>
      </p>

      <form onSubmit={onVerify} className="space-y-6">
        <div className="flex justify-center gap-2 mb-6">
          {otp.map((data, index) => (
            <input
              ref={(el) => (inputRefs.current[index] = el)}
              aria-label={`OTP digit ${index + 1}`}
              className={`w-12 h-14 text-center border focus:ring-2 focus:ring-blue-500 rounded-xl text-xl font-semibold outline-none transition-all duration-200 ${
                isAllSelected 
                  ? 'bg-blue-50 border-blue-500 text-blue-700' 
                  : 'border-gray-300 focus:border-blue-500 bg-white text-gray-900'
              }`}
              type="tel"
              inputMode="numeric"
              autoComplete="one-time-code"
              autoCapitalize="off"
              autoCorrect="off"
              maxLength={1}
              key={index}
              value={data}
              onChange={(e) => handleOtpChange(e.target, index)}
              onKeyDown={(e) => handleOtpKeyDown(e, index)}
              onPaste={handleOtpPaste}
              onFocus={(e) => {
                const target = e.target;
                setTimeout(() => target.setSelectionRange(target.value.length, target.value.length), 0);
                setIsAllSelected(false);
              }}
              onClick={(e) => {
                const target = e.target;
                setTimeout(() => target.setSelectionRange(target.value.length, target.value.length), 0);
                setIsAllSelected(false);
              }}
              // using onClick/onFocus to gracefully remove the "All Selected" visual state if they interact
            />
          ))}
        </div>

        <button
          type="submit"
          disabled={otp.join("").length !== OTP_LENGTH || isVerifying}
          className={`w-full flex justify-center py-3.5 px-4 rounded-xl text-sm font-semibold text-white transition-colors duration-200 ${
            otp.join("").length === OTP_LENGTH && !isVerifying
              ? "bg-blue-600 hover:bg-blue-700 cursor-pointer" 
              : "bg-blue-300 cursor-not-allowed"
          }`}
        >
          {isVerifying ? "Verifying..." : "Verify"}
        </button>
      </form>

      <p className="mt-6 text-base text-gray-500">
        Didn't receive the code?{" "}
        <button type="button" className="font-semibold underline hover:text-gray-900 cursor-pointer text-gray-900">
          Resend
        </button>
      </p>
    </div>
  );
}
