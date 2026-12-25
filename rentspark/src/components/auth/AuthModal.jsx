import React, { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { X, ChevronLeft } from "lucide-react";
import toast from "react-hot-toast";
import ProfileSetupStep from "./ProfileSetupStep";
import OtpStep from "./OtpStep";
import IdentifierStep from "./IdentifierStep";
import useBodyScrollLock from "./useBodyScrollLock";
import useOverlayScrollbar from "./useOverlayScrollbar";
import { parseIdentifier } from "./authStorage";
import { createUser, lookupUser } from "../../api";
import "./auth-modal.css";

// Temporary development auth: the OTP step below is simulated on the client.
// No OTP is delivered or verified on the server yet; the backend/database is
// only used to check whether the identifier belongs to an existing account and
// to create new users after the simulated OTP step. It honours the request's
// AbortSignal, so closing the modal cancels a pending step instead of resolving
// into a toast.
function simulatedDelay(ms, signal) {
  return new Promise((resolve, reject) => {
    function onAbort() {
      clearTimeout(timer);
      reject(new DOMException("Aborted", "AbortError"));
    }

    const timer = setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve();
    }, ms);

    if (signal?.aborted) {
      onAbort();
      return;
    }
    signal?.addEventListener("abort", onAbort, { once: true });
  });
}

export default function AuthModal({ isOpen, onClose, onLoginSuccess }) {
  const [isClosing, setIsClosing] = useState(false);
  const [step, setStep] = useState("identifier"); // 'identifier' | 'otp' | 'profile'
  const [identifier, setIdentifier] = useState("");
  const [existingUser, setExistingUser] = useState(null);
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [isAllSelected, setIsAllSelected] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  const [profileForm, setProfileForm] = useState({
    firstName: "",
    lastName: "",
    dob: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [profileErrors, setProfileErrors] = useState({});
  
  const isMountedRef = useRef(false);
  const sendAbortRef = useRef(null);
  const verifyAbortRef = useRef(null);
  const profileAbortRef = useRef(null);
  const navTimeoutRef = useRef(null);

  // Cancels any in-flight send/verify request and the pending post-login
  // navigation timer. Shared by the close handler and the unmount cleanup.
  const cancelPendingRequests = () => {
    sendAbortRef.current?.abort();
    verifyAbortRef.current?.abort();
    profileAbortRef.current?.abort();
    sendAbortRef.current = null;
    verifyAbortRef.current = null;
    profileAbortRef.current = null;
    if (navTimeoutRef.current) {
      clearTimeout(navTimeoutRef.current);
      navTimeoutRef.current = null;
    }
  };

  // Freeze the page behind the modal and restore scroll position on close.
  useBodyScrollLock(isOpen);

  // Custom overlay scrollbar for the profile step: returns the ref for the
  // native scroll container plus the thumb geometry and arrow scrolling.
  const {
    scrollRef,
    overlayThumb,
    updateOverlayThumb,
    scrollByArrow,
  } = useOverlayScrollbar(step === "profile");

  // Cleanup timeout on unmount
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      cancelPendingRequests();
    };
  }, []);

  // Reset state when modal opens, handle hide animation
  useEffect(() => {
    if (isOpen) {
      setIsClosing(false);
      setStep("identifier");
      setIdentifier("");
      setExistingUser(null);
      setOtp(["", "", "", "", "", ""]);
      setIsAllSelected(false);
      setIsVerifying(false);
      setIsSending(false);
      setIsRegistering(false);
      setProfileForm({ firstName: "", lastName: "", dob: "", password: "" });
      setShowPassword(false);
      setAgreedToTerms(false);
      setProfileErrors({});
    }
  }, [isOpen]);

  const handleClose = () => {
    cancelPendingRequests();

    setIsClosing(true);
    // Wait for the exit animation to finish before completely unmounting
    setTimeout(() => {
      if (!isMountedRef.current) return;
      setIsClosing(false);
      onClose();
    }, 250); 
  };

  if (!isOpen && !isClosing) return null;

  // Maps a backend user row (from lookup or create) to the AuthContext profile
  // shape, preserving the MySQL user ID and profile details.
  const profileFromUser = (user) => ({
    id: user.id,
    name: `${user.first_name || ""} ${user.last_name || ""}`.trim(),
    email: user.email || "",
    phone: user.phone || "",
  });

  const handleIdentifierSubmit = async (e) => {
    e.preventDefault();
    const val = identifier.trim();

    // Simple email or phone check
    const { isEmail, phone } = parseIdentifier(val);
    const isPhone = phone.length === 10;

    if (!isEmail && !isPhone) {
      toast.error("Please enter a valid email or phone number.");
      return;
    }

    setIsSending(true);
    sendAbortRef.current?.abort();
    const controller = new AbortController();
    sendAbortRef.current = controller;

    try {
      // Backend/database is the source of truth for whether an account exists.
      const result = await lookupUser(val, { signal: controller.signal });
      if (!isMountedRef.current) return;
      setExistingUser(result.exists && result.user ? result.user : null);

      // Temporary dev behaviour: OTP is simulated on the client only.
      await simulatedDelay(800, controller.signal);

      if (!isMountedRef.current) return;
      toast.success("Verification code sent!");
      setStep("otp");
    } catch (error) {
      if (error.name === "AbortError") return;
      if (!isMountedRef.current) return;
      toast.error(error.message || "Could not check your account. Please try again.");
    } finally {
      if (isMountedRef.current) setIsSending(false);
      if (sendAbortRef.current === controller) sendAbortRef.current = null;
    }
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
    const controller = new AbortController();
    verifyAbortRef.current = controller;

    try {
      // Temporary dev behaviour: any 6-digit OTP is accepted. No OTP is
      // delivered or verified on the backend in this phase.
      await simulatedDelay(800, controller.signal);

      if (!isMountedRef.current) return;

      toast.success("Successfully verified!");

      if (existingUser) {
        const profile = profileFromUser(existingUser);
        handleClose();

        navTimeoutRef.current = setTimeout(() => {
          onLoginSuccess(profile);
        }, 250);
        return;
      }

      setStep("profile");
    } catch (error) {
      if (error.name === "AbortError") return;
      if (!isMountedRef.current) return;
      toast.error("Verification failed. Please try again.");
    } finally {
      if (isMountedRef.current) {
        setIsVerifying(false);
      }
      if (verifyAbortRef.current === controller) verifyAbortRef.current = null;
    }
  };

  const handleProfileFieldChange = (field, value) => {
    setProfileForm((prev) => ({ ...prev, [field]: value }));
    setProfileErrors((prev) => (prev[field] ? { ...prev, [field]: undefined } : prev));
  };

  const handleAgreedToTermsChange = (checked) => {
    setAgreedToTerms(checked);
    if (checked) {
      setProfileErrors((prev) => ({ ...prev, terms: undefined }));
    }
  };

  // Validates the profile step, persists the new user through the backend and
  // hands the returned profile to the existing AuthContext via `onLoginSuccess`,
  // preserving the MySQL user ID and the email/phone captured earlier. The
  // password is intentionally neither sent nor persisted in this dev flow.
  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    if (isRegistering) return;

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

    const { isEmail, email, phone } = parseIdentifier(identifier);

    setIsRegistering(true);
    profileAbortRef.current?.abort();
    const controller = new AbortController();
    profileAbortRef.current = controller;

    try {
      let user;
      try {
        user = await createUser(
          {
            first_name: firstName,
            last_name: lastName,
            dob: profileForm.dob,
            email: isEmail ? email : null,
            phone: isEmail ? null : phone,
          },
          { signal: controller.signal }
        );
      } catch (error) {
        // Duplicate-account race: another request created this account after
        // the initial lookup. Re-check the backend and sign in with that user
        // instead of showing a duplicate-account error.
        if (error.status !== 409) throw error;
        const result = await lookupUser(identifier, { signal: controller.signal });
        if (!result.exists || !result.user) throw error;
        user = result.user;
      }

      if (!isMountedRef.current) return;

      const profile = profileFromUser(user);

      handleClose();

      navTimeoutRef.current = setTimeout(() => {
        onLoginSuccess(profile);
      }, 250);
    } catch (error) {
      if (error.name === "AbortError") return;
      if (!isMountedRef.current) return;
      // Never surface backend duplicate-account wording in the unified flow.
      toast.error(
        error.status === 409
          ? "This account is already available. Please try logging in again."
          : error.message || "Could not create your account. Please try again."
      );
    } finally {
      if (isMountedRef.current) setIsRegistering(false);
      if (profileAbortRef.current === controller) profileAbortRef.current = null;
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-0">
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
                setExistingUser(null);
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
            <IdentifierStep
              identifier={identifier}
              onIdentifierChange={setIdentifier}
              onSubmit={handleIdentifierSubmit}
              isSending={isSending}
            />
          ) : step === "otp" ? (
            <OtpStep
              identifier={identifier}
              otp={otp}
              setOtp={setOtp}
              isAllSelected={isAllSelected}
              setIsAllSelected={setIsAllSelected}
              isVerifying={isVerifying}
              onVerify={handleOtpVerify}
            />
          ) : (
            <ProfileSetupStep
              form={profileForm}
              errors={profileErrors}
              onFieldChange={handleProfileFieldChange}
              agreedToTerms={agreedToTerms}
              onAgreedToTermsChange={handleAgreedToTermsChange}
              showPassword={showPassword}
              onToggleShowPassword={() => setShowPassword((prev) => !prev)}
              onSubmit={handleProfileSubmit}
              isSubmitting={isRegistering}
            />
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