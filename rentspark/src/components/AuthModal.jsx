import React, { useState, useEffect, useRef, useCallback } from "react";
import { createPortal } from "react-dom";
import { X, ChevronLeft, CalendarDays, Eye, EyeOff } from "lucide-react";
import toast from "react-hot-toast";

// Dummy "new vs returning" detection. Real OTP/auth is intentionally not wired
// up, so we keep a small client-side registry of identifiers that finished
// profile setup. Returning users with a stored profile skip the profile step.
const KNOWN_USERS_KEY = "rentspark_known_users";

function normalizeIdentifier(value) {
  const trimmed = (value || "").trim();
  if (!trimmed) return "";
  return trimmed.includes("@")
    ? trimmed.toLowerCase()
    : trimmed.replace(/\D/g, "").slice(-10);
}

function readKnownUsers() {
  try {
    const raw = window.localStorage.getItem(KNOWN_USERS_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function rememberUser(identifier, profile) {
  try {
    const known = readKnownUsers();
    known[identifier] = profile;
    window.localStorage.setItem(KNOWN_USERS_KEY, JSON.stringify(known));
  } catch {
    // Storage unavailable: registration simply won't persist for next time.
  }
}

const PROFILE_LABEL_CLASS =
  "block text-[11px] font-semibold uppercase tracking-[0.08em] text-gray-500 mb-1.5";
const PROFILE_INPUT_CLASS =
  "block w-full rounded-xl border bg-stone-50 px-4 py-3.5 text-sm text-gray-900 placeholder-gray-400 outline-none transition-all duration-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500";

// The profile step's overlay scrollbar track is shortened to this fraction of
// the scroll area so it sits centered with equal gaps above and below it.
const OVERLAY_TRACK_RATIO = 0.7;

export default function AuthModal({ isOpen, onClose, onLoginSuccess }) {
  const [isClosing, setIsClosing] = useState(false);
  const [step, setStep] = useState("identifier"); // 'identifier' | 'otp' | 'profile'
  const [identifier, setIdentifier] = useState("");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [isAllSelected, setIsAllSelected] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [profileForm, setProfileForm] = useState({
    firstName: "",
    lastName: "",
    dob: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [profileErrors, setProfileErrors] = useState({});
  
  const inputRefs = useRef([]);
  const isMountedRef = useRef(false);
  const sendAbortRef = useRef(null);
  const verifyAbortRef = useRef(null);
  const navTimeoutRef = useRef(null);
  const scrollRef = useRef(null);
  const [overlayThumb, setOverlayThumb] = useState({
    top: 0,
    height: 0,
    trackHeight: 0,
    visible: false,
  });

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
      setIdentifier("");
      setOtp(["", "", "", "", "", ""]);
      setIsAllSelected(false);
      setIsVerifying(false);
      setIsSending(false);
      setProfileForm({ firstName: "", lastName: "", dob: "", password: "" });
      setShowPassword(false);
      setAgreedToTerms(false);
      setProfileErrors({});
    }
  }, [isOpen]);

  // Scroll lock for the page behind the modal.
  // 1. The window: pinned with the fixed-body technique so it can't scroll.
  //    The body is offset by the current scroll position, and the page
  //    scrollbar is left visible so nothing shifts sideways.
  // 2. Inner scroll containers (e.g. <main> on /rentals at md+, where the
  //    window itself does not scroll): the window lock does not reach these,
  //    so each one is frozen and its scroll offset is captured and restored.
  useEffect(() => {
    if (!isOpen) return;

    const { body, documentElement } = document;
    const scrollY = window.scrollY;
    const scrollbarWidth = window.innerWidth - documentElement.clientWidth;

    const previousBody = {
      position: body.style.position,
      top: body.style.top,
      left: body.style.left,
      width: body.style.width,
    };
    const previousHtmlOverflowY = documentElement.style.overflowY;

    const scrollers = Array.from(document.querySelectorAll("main"))
      .filter((el) => el.scrollHeight > el.clientHeight + 1)
      .map((el) => ({
        el,
        scrollTop: el.scrollTop,
        scrollLeft: el.scrollLeft,
        overflowX: el.style.overflowX,
        overflowY: el.style.overflowY,
        scrollbarGutter: el.style.scrollbarGutter,
      }));

    // A real (space-taking) page scrollbar would vanish when the body is
    // pinned, so keep it rendered to hold the page width steady. Overlay
    // scrollbars take no space, so there is nothing to preserve for them.
    if (scrollbarWidth > 0) documentElement.style.overflowY = "scroll";

    body.style.position = "fixed";
    body.style.top = `-${scrollY}px`;
    body.style.left = "0";
    body.style.width = "100%";

    scrollers.forEach(({ el }) => {
      el.style.overflowX = "hidden";
      el.style.overflowY = "hidden";
      // Reserve the space the now-hidden scrollbar gave up so the inner
      // content cannot shift.
      el.style.scrollbarGutter = "stable";
    });

    return () => {
      body.style.position = previousBody.position;
      body.style.top = previousBody.top;
      body.style.left = previousBody.left;
      body.style.width = previousBody.width;
      documentElement.style.overflowY = previousHtmlOverflowY;

      scrollers.forEach(({ el, scrollTop, scrollLeft, overflowX, overflowY, scrollbarGutter }) => {
        el.style.overflowX = overflowX;
        el.style.overflowY = overflowY;
        el.style.scrollbarGutter = scrollbarGutter;
        el.scrollTop = scrollTop;
        el.scrollLeft = scrollLeft;
      });

      window.scrollTo(0, scrollY);
    };
  }, [isOpen]);

  // Focus the first OTP input automatically when step changes to 'otp'
  useEffect(() => {
    if (step === "otp") {
      inputRefs.current[0]?.focus();
    }
  }, [step]);

  // Maps the profile scroll container's scroll position/size onto the short,
  // centered overlay scrollbar. The native container does the actual scrolling.
  const updateOverlayThumb = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const { scrollTop, scrollHeight, clientHeight } = el;
    const canScroll = scrollHeight - clientHeight > 1;
    if (!canScroll) {
      setOverlayThumb((prev) =>
        prev.visible
          ? { top: 0, height: 0, trackHeight: 0, visible: false }
          : prev
      );
      return;
    }
    const trackHeight = Math.round(clientHeight * OVERLAY_TRACK_RATIO);
    const height = Math.max(
      24,
      Math.round(trackHeight * (clientHeight / scrollHeight))
    );
    const maxScroll = scrollHeight - clientHeight;
    const top =
      maxScroll > 0
        ? Math.round((trackHeight - height) * (scrollTop / maxScroll))
        : 0;
    setOverlayThumb({ top, height, trackHeight, visible: true });
  }, []);

  // Recompute the overlay when the profile step mounts.
  useEffect(() => {
    if (step !== "profile") return;
    const id = requestAnimationFrame(updateOverlayThumb);
    return () => cancelAnimationFrame(id);
  }, [step, updateOverlayThumb]);

  // Up/down arrow buttons on the overlay nudge the native scroll container.
  const scrollByArrow = (direction) => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollBy({
      top: direction * Math.round(el.clientHeight * 0.5),
      behavior: "smooth",
    });
  };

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

      // Simulated delay and mock response since backend isn't connected yet.
      await new Promise(resolve => setTimeout(resolve, 800));

      if (!isMountedRef.current) return;

      // Dummy new/returning check: an identifier that already completed profile
      // setup before is treated as a returning user and skips the profile step.
      const normalizedId = normalizeIdentifier(identifier);
      const existingProfile = readKnownUsers()[normalizedId];
      const isNewUser = !existingProfile;

      toast.success("Successfully verified!");

      if (isNewUser) {
        setStep("profile");
        return;
      }

      handleClose();

      navTimeoutRef.current = setTimeout(() => {
        onLoginSuccess(existingProfile);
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

  const handleProfileFieldChange = (field, value) => {
    setProfileForm((prev) => ({ ...prev, [field]: value }));
    setProfileErrors((prev) => (prev[field] ? { ...prev, [field]: undefined } : prev));
  };

  // Validates the profile step, combines the names and hands the profile to the
  // existing AuthContext via `onLoginSuccess`, preserving the email/phone
  // captured earlier. The password is intentionally never persisted.
  const handleProfileSubmit = (e) => {
    e.preventDefault();
    const firstName = profileForm.firstName.trim();
    const lastName = profileForm.lastName.trim();

    const nextErrors = {};
    if (!firstName) nextErrors.firstName = "First name is required.";
    if (!lastName) nextErrors.lastName = "Last name is required.";
    if (!profileForm.dob) nextErrors.dob = "Date of birth is required.";
    if (!profileForm.password) nextErrors.password = "Password is required.";
    else if (profileForm.password.length < 6)
      nextErrors.password = "Password must be at least 6 characters.";
    if (!agreedToTerms) nextErrors.terms = "Please accept the Terms to continue.";

    setProfileErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const trimmedIdentifier = identifier.trim();
    const isEmail = trimmedIdentifier.includes("@");
    const profile = {
      name: `${firstName} ${lastName}`.trim(),
      email: isEmail ? trimmedIdentifier : "",
      phone: isEmail ? "" : trimmedIdentifier.replace(/\D/g, "").slice(-10),
    };

    rememberUser(normalizeIdentifier(identifier), profile);

    handleClose();

    navTimeoutRef.current = setTimeout(() => {
      onLoginSuccess(profile);
    }, 250);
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
          /* Normal native scrollbar, scoped to this modal's scroll container
             only. The 15px width is the platform default, so the form and
             button widths stay unchanged. */
          .auth-modal-scroll {
            scrollbar-width: auto;
            scrollbar-color: #cbd5e1 #f1f5f9;
          }
          .auth-modal-scroll::-webkit-scrollbar {
            width: 15px;
            height: 15px;
          }
          .auth-modal-scroll::-webkit-scrollbar-track {
            background: #f1f5f9;
            border-radius: 9999px;
          }
          .auth-modal-scroll::-webkit-scrollbar-thumb {
            background: #cbd5e1;
            border: 3px solid #f1f5f9;
            border-radius: 9999px;
          }
          .auth-modal-scroll::-webkit-scrollbar-thumb:hover {
            background: #94a3b8;
          }
          /* Profile step only: keep the native scroll container (and its 15px
             gutter, so the form width is unchanged) but draw the native
             scrollbar invisible. A short, centered custom overlay is rendered
             over it instead. */
          .auth-modal-scroll--overlay {
            scrollbar-color: transparent transparent;
          }
          .auth-modal-scroll--overlay::-webkit-scrollbar-thumb,
          .auth-modal-scroll--overlay::-webkit-scrollbar-track {
            background: transparent;
          }
          .auth-modal-scroll--overlay::-webkit-scrollbar-button {
            display: none;
          }
        `}
      </style>
      
      {/* Backdrop */}
      <div 
        className={`fixed inset-0 bg-black/40 backdrop-blur-[2px] ${isClosing ? 'animate-backdrop-out' : 'animate-backdrop'}`}
        onClick={handleClose}
      />
      
      {/* Modal Content */}
      <div className={`relative bg-white w-full max-w-md rounded-3xl shadow-2xl border border-gray-200 overflow-hidden z-10 h-[500px] max-h-[90vh] flex flex-col ${isClosing ? 'animate-modal-out' : 'animate-modal'}`}>
        
        {/* Header Controls */}
        <div className={`relative pt-6 pb-2 flex flex-col items-center shrink-0 ${step === "profile" ? "min-h-[3.25rem]" : ""}`}>
          {(step === "otp" || step === "profile") && (
            <button 
              type="button"
              onClick={() => {
                if (step === "profile") {
                  setStep("otp");
                  return;
                }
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

        <div
          ref={scrollRef}
          onScroll={step === "profile" ? updateOverlayThumb : undefined}
          className={`auth-modal-scroll px-6 pb-6 overflow-y-auto flex-grow flex flex-col ${
            step === "profile"
              ? "auth-modal-scroll--overlay justify-start pt-2"
              : "justify-center"
          }`}
        >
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
          ) : step === "otp" ? (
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
          ) : (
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

              <form onSubmit={handleProfileSubmit} noValidate className="space-y-6 text-left">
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
                      value={profileForm.firstName}
                      onChange={(e) => handleProfileFieldChange("firstName", e.target.value)}
                      className={`${PROFILE_INPUT_CLASS} ${
                        profileErrors.firstName ? "border-red-400" : "border-gray-300"
                      }`}
                    />
                    {profileErrors.firstName && (
                      <p className="mt-1.5 text-xs font-medium text-red-500">
                        {profileErrors.firstName}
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
                      value={profileForm.lastName}
                      onChange={(e) => handleProfileFieldChange("lastName", e.target.value)}
                      className={`${PROFILE_INPUT_CLASS} ${
                        profileErrors.lastName ? "border-red-400" : "border-gray-300"
                      }`}
                    />
                    {profileErrors.lastName && (
                      <p className="mt-1.5 text-xs font-medium text-red-500">
                        {profileErrors.lastName}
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
                      value={profileForm.dob}
                      onChange={(e) => handleProfileFieldChange("dob", e.target.value)}
                      className={`${PROFILE_INPUT_CLASS} pr-11 ${
                        profileErrors.dob ? "border-red-400" : "border-gray-300"
                      } [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:inset-0 [&::-webkit-calendar-picker-indicator]:h-full [&::-webkit-calendar-picker-indicator]:w-full [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-0`}
                    />
                    <CalendarDays
                      size={18}
                      aria-hidden="true"
                      className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                    />
                  </div>
                  {profileErrors.dob ? (
                    <p className="mt-1.5 text-xs font-medium text-red-500">{profileErrors.dob}</p>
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
                      value={profileForm.password}
                      onChange={(e) => handleProfileFieldChange("password", e.target.value)}
                      className={`${PROFILE_INPUT_CLASS} pr-11 ${
                        profileErrors.password ? "border-red-400" : "border-gray-300"
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-600 transition-colors cursor-pointer"
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                  {profileErrors.password && (
                    <p className="mt-1.5 text-xs font-medium text-red-500">
                      {profileErrors.password}
                    </p>
                  )}
                </div>

                <div>
                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={agreedToTerms}
                      onChange={(e) => {
                        setAgreedToTerms(e.target.checked);
                        if (e.target.checked) {
                          setProfileErrors((prev) => ({ ...prev, terms: undefined }));
                        }
                      }}
                      className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-600">
                      I agree to RentSpark's Terms of Service and Privacy Policy
                    </span>
                  </label>
                  {profileErrors.terms && (
                    <p className="mt-1.5 text-xs font-medium text-red-500">{profileErrors.terms}</p>
                  )}
                </div>

                <button
                  type="submit"
                  className="flex w-full justify-center rounded-xl bg-blue-600 px-4 py-3.5 text-sm font-semibold text-white shadow-sm transition-colors duration-200 hover:bg-blue-700 cursor-pointer"
                >
                  Agree and Continue
                </button>
              </form>
            </div>
          )}
        </div>

        {/* Short, vertically centered overlay scrollbar for the profile step.
            The up/down arrows are native-style caps that span the full track
            width and join the track, with rounded outer corners. It is purely
            visual (pointer-events disabled except on the arrows); the native
            scroll container underneath still handles wheel/touch/trackpad
            scrolling. */}
        {step === "profile" && overlayThumb.visible && (
          <div className="pointer-events-none absolute right-0 top-8 bottom-0 z-20 flex w-[15px] items-center justify-center">
            <div className="flex flex-col items-center select-none">
              <button
                type="button"
                aria-label="Scroll up"
                onClick={() => scrollByArrow(-1)}
                className="pointer-events-auto flex h-4 w-2 cursor-pointer items-center justify-center rounded-t-full bg-gray-100 text-[#8b8b8b] transition-colors hover:bg-gray-200 hover:text-[#6b6b6b]"
              >
                <svg width="7" height="5" viewBox="0 0 7 5" aria-hidden="true">
                  <polygon points="3.5,0 7,5 0,5" fill="currentColor" />
                </svg>
              </button>
              <div
                className="relative w-2 bg-gray-100"
                style={{ height: overlayThumb.trackHeight }}
              >
                <div
                  className="absolute left-0 w-full rounded-full bg-gray-400"
                  style={{ top: overlayThumb.top, height: overlayThumb.height }}
                />
              </div>
              <button
                type="button"
                aria-label="Scroll down"
                onClick={() => scrollByArrow(1)}
                className="pointer-events-auto flex h-4 w-2 cursor-pointer items-center justify-center rounded-b-full bg-gray-100 text-[#8b8b8b] transition-colors hover:bg-gray-200 hover:text-[#6b6b6b]"
              >
                <svg width="7" height="5" viewBox="0 0 7 5" aria-hidden="true">
                  <polygon points="3.5,5 7,0 0,0" fill="currentColor" />
                </svg>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}