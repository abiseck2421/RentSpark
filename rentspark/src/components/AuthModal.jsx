import React, { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { X, ChevronLeft } from "lucide-react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

export default function AuthModal({ isOpen, onClose, onLoginSuccess }) {
  const [isClosing, setIsClosing] = useState(false);
  const [step, setStep] = useState("identifier"); // 'identifier' or 'otp'
  const [name, setName] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [isAllSelected, setIsAllSelected] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isSending, setIsSending] = useState(false);
  
  const inputRefs = useRef([]);
  const isMountedRef = useRef(false);
  const sendAbortRef = useRef(null);
  const verifyAbortRef = useRef(null);
  const navTimeoutRef = useRef(null);
  const navigate = useNavigate();

  // Cleanup timeout on unmount
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      sendAbortRef.current?.abort();
      verifyAbortRef.current?.abort();
      sendAbortRef.current = null;
      verifyAbortRef.current = null;
      if (navTimeoutRef.current) clearTimeout(navTimeoutRef.current);
    };
  }, []);

  // Reset state when modal opens, handle hide animation
  useEffect(() => {
    if (isOpen) {
      setIsClosing(false);
      setStep("identifier");
      setName("");
      setIdentifier("");
      setOtp(["", "", "", "", "", ""]);
      setIsAllSelected(false);
      setIsVerifying(false);
      setIsSending(false);
    }
  }, [isOpen]);

  // Focus the first OTP input automatically when step changes to 'otp'
  useEffect(() => {
    if (step === "otp") {
      inputRefs.current[0]?.focus();
    }
  }, [step]);

  const handleClose = () => {
    sendAbortRef.current?.abort();
    verifyAbortRef.current?.abort();
    sendAbortRef.current = null;
    verifyAbortRef.current = null;
    if (navTimeoutRef.current) clearTimeout(navTimeoutRef.current);

    setIsClosing(true);
    // Wait for the exit animation to finish before completely unmounting
    setTimeout(() => {
      if (!isMountedRef.current) return;
      setIsClosing(false);
      onClose();
    }, 250); 
  };

  if (!isOpen && !isClosing) return null;

  const handleIdentifierSubmit = async (e) => {
    e.preventDefault();
    const val = identifier.trim();
    
    // Normalize phone input
    const normalizedPhone = val.replace(/\D/g, "").slice(-10);
    
    // Simple email or phone check
    const isEmail = val.includes('@');
    const isPhone = normalizedPhone.length === 10;

    if (!isEmail && !isPhone) {
      toast.error("Please enter a valid email or phone number.");
      return;
    }
    
    setIsSending(true);
    sendAbortRef.current?.abort();
    sendAbortRef.current = new AbortController();
    
    try {
      /* 
      // Uncomment this block when your backend /api/send-otp route is ready
      const backendIdentifier = isEmail ? val : normalizedPhone;
      const res = await fetch("/api/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: backendIdentifier }),
        signal: sendAbortRef.current.signal
      });
      if (!res.ok) throw new Error("API error");
      */
      
      // Simulated delay since backend isn't connected yet
      await new Promise(resolve => setTimeout(resolve, 800));
      
      if (!isMountedRef.current) return;
      toast.success("Verification code sent!");
      setStep("otp");
    } catch (error) {
      if (error.name === "AbortError") return;
      if (!isMountedRef.current) return;
      toast.error("Failed to send verification code. Please try again.");
    } finally {
      if (isMountedRef.current) setIsSending(false);
      sendAbortRef.current = null;
    }
  };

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

    let newOtp = [...otp];
    
    // Handle multiple digits (e.g. native autofill or fast typing bypassing restrictions)
    if (value.length > 1) {
      setIsAllSelected(false);
      const maxLen = Math.min(value.length, 6);
      for (let i = 0; i < 6; i++) {
          newOtp[i] = i < maxLen ? value[i] : "";
      }
      setOtp(newOtp);
      const focusIndex = Math.min(value.length, 5);
      inputRefs.current[focusIndex]?.focus();
      return;
    }
    
    // If everything was selected and user types a number, clear old ones and start fresh
    if (isAllSelected) {
      newOtp = ["", "", "", "", "", ""];
      newOtp[0] = value.slice(-1);
      setOtp(newOtp);
      setIsAllSelected(false);
      
      inputRefs.current[1]?.focus();
      return;
    }

    newOtp[index] = value.slice(-1);
    setOtp(newOtp);

    if (value !== "" && index < 5) {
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
        setOtp(["", "", "", "", "", ""]);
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
    } else if (e.key === "ArrowRight" && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpPaste = (e) => {
    e.preventDefault();
    if (otp.join("").length === 6 && !isAllSelected) return; // Prevent unnecessary paste handling if all OTP fields are already filled
    
    let pastedData = e.clipboardData.getData("text/plain").trim();
    pastedData = pastedData.replace(/\D/g, "");
    
    if (!pastedData) return;

    setIsAllSelected(false);
    const newOtp = ["", "", "", "", "", ""];
    
    const maxLen = Math.min(pastedData.length, 6);

    for (let i = 0; i < 6; i++) {
        newOtp[i] = i < maxLen ? pastedData[i] : "";
    }
    setOtp(newOtp);

    const focusIndex = Math.min(pastedData.length, 5);
    inputRefs.current[focusIndex]?.focus();
  };

  const handleOtpVerify = async (e) => {
    e.preventDefault();
    if (isVerifying) return;
    
    const enteredOtp = otp.join("");
    if (enteredOtp.length !== 6) {
      toast.error("Please enter a valid 6-digit code.");
      return;
    }
    
    setIsVerifying(true);
    verifyAbortRef.current?.abort();
    verifyAbortRef.current = new AbortController();
    
    try {
      /*
      // Uncomment this block when your backend /api/check-user route is ready
      const backendIdentifier = identifier.trim().includes('@') ? identifier.trim() : identifier.replace(/\D/g, "").slice(-10);
      const res = await fetch("/api/check-user", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: backendIdentifier, otp: enteredOtp }),
        signal: verifyAbortRef.current.signal
      });
      if (!res.ok) throw new Error("API error");
      const { isNewUser } = await res.json();
      */

      // Simulated delay and mock response since backend isn't connected yet
      await new Promise(resolve => setTimeout(resolve, 800));
      const isNewUser = false; 

      if (!isMountedRef.current) return;

      toast.success("Successfully verified!");

      const trimmedIdentifier = identifier.trim();
      const isEmail = trimmedIdentifier.includes("@");
      const profile = {
        name: name.trim(),
        email: isEmail ? trimmedIdentifier : "",
        phone: isEmail ? "" : trimmedIdentifier.replace(/\D/g, "").slice(-10),
      };

      handleClose();
      
      navTimeoutRef.current = setTimeout(() => {
        if (isNewUser) {
          navigate("/profile-setup");
        } else {
          onLoginSuccess(profile);
        }
      }, 250);
    } catch (error) {
      if (error.name === "AbortError") return;
      if (!isMountedRef.current) return;
      toast.error("Verification failed. Please try again.");
    } finally {
      if (isMountedRef.current) {
        setIsVerifying(false);
      }
      verifyAbortRef.current = null;
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-0">
      <style>
        {`
          @keyframes backdropFade {
            from { opacity: 0; }
            to { opacity: 1; }
          }
          @keyframes backdropFadeOut {
            from { opacity: 1; }
            to { opacity: 0; }
          }
          @keyframes modalPop {
            from { opacity: 0; transform: scale(0.95) translateY(10px); }
            to { opacity: 1; transform: scale(1) translateY(0); }
          }
          @keyframes modalPopOut {
            from { opacity: 1; transform: scale(1) translateY(0); }
            to { opacity: 0; transform: scale(0.95) translateY(10px); }
          }
          .animate-backdrop {
            animation: backdropFade 0.2s ease-out forwards;
          }
          .animate-backdrop-out {
            animation: backdropFadeOut 0.2s ease-in forwards;
          }
          .animate-modal {
            /* start hidden */
            opacity: 0;
            /* delay popup by 0.35s so backdrop blurs first */
            animation: modalPop 0.3s cubic-bezier(0.16, 1, 0.3, 1) 0.35s forwards;
          }
          .animate-modal-out {
            animation: modalPopOut 0.2s ease-in forwards;
          }
        `}
      </style>
      
      {/* Backdrop */}
      <div 
        className={`fixed inset-0 bg-black/40 backdrop-blur-[2px] ${isClosing ? 'animate-backdrop-out' : 'animate-backdrop'}`}
        onClick={handleClose}
      />
      
      {/* Modal Content */}
      <div className={`relative bg-white w-full max-w-md rounded-3xl shadow-2xl border border-gray-200 overflow-hidden z-10 max-h-[90vh] min-h-[500px] flex flex-col ${isClosing ? 'animate-modal-out' : 'animate-modal'}`}>
        
        {/* Header Controls */}
        <div className="relative pt-6 pb-2 flex flex-col items-center shrink-0">
          {step === "otp" && (
            <button 
              type="button"
              onClick={() => {
                setStep("identifier");
                setOtp(["", "", "", "", "", ""]);
                setIsAllSelected(false);
              }}
              className="absolute top-4 left-4 p-2 text-gray-500 hover:bg-gray-100 rounded-full transition-colors cursor-pointer"
            >
              <ChevronLeft size={20} />
            </button>
          )}
          <button 
            type="button"
            onClick={handleClose}
            className="absolute top-4 right-4 p-2 text-gray-500 hover:bg-gray-100 rounded-full transition-colors cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>

        <div className="px-6 pb-6 overflow-y-auto flex-grow flex flex-col justify-center">
          {step === "identifier" ? (
            <>
              <h2 
                className="text-[24px] font-bold text-gray-900 mb-8 text-center"
                style={{ fontFamily: "'Poppins', sans-serif" }}
              >
                Log in or sign up
              </h2>
              <form onSubmit={handleIdentifierSubmit} className="space-y-5">
                <input
                  type="text"
                  required
                  className="block w-full px-5 py-4 bg-gray-50 border border-gray-300 rounded-xl text-gray-900 placeholder-gray-500 focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all duration-200"
                  placeholder="Phone number or email"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                />

                <button
                  type="submit"
                  disabled={isSending}
                  className={`w-full flex justify-center py-4 px-4 rounded-xl shadow-sm text-[15px] font-semibold text-white transition-colors duration-200 ${
                    isSending ? "bg-blue-400 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-700 cursor-pointer"
                  }`}
                >
                  {isSending ? "Sending..." : "Continue"}
                </button>
              </form>

              <div className="mt-8 mb-8">
                <div className="relative flex items-center">
                  <div className="flex-grow border-t border-gray-300" />
                  <span className="mx-4 text-base font-medium text-gray-500">or</span>
                  <div className="flex-grow border-t border-gray-300" />
                </div>
              </div>

              <div className="flex justify-center gap-4">
                <button type="button" className="flex-1 flex items-center justify-center p-4 border border-gray-300 rounded-xl bg-white hover:bg-gray-50 hover:border-blue-500 transition-all duration-200 cursor-pointer">
                  <img className="h-6 w-6" src="https://www.svgrepo.com/show/475656/google-color.svg" alt="Google" />
                </button>
                <button type="button" className="flex-1 flex items-center justify-center p-4 border border-gray-300 rounded-xl bg-white hover:bg-gray-50 hover:border-blue-500 transition-all duration-200 cursor-pointer">
                   <svg className="h-6 w-6 text-gray-900" fill="currentColor" viewBox="0 0 384 512">
                    <path d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zm-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z" />
                  </svg>
                </button>
              </div>
            </>
          ) : (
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

              <form onSubmit={handleOtpVerify} className="space-y-6">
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
                  disabled={otp.join("").length !== 6 || isVerifying}
                  className={`w-full flex justify-center py-3.5 px-4 rounded-xl text-sm font-semibold text-white transition-colors duration-200 ${
                    otp.join("").length === 6 && !isVerifying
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
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}