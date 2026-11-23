import { useEffect, useRef, useState } from "react";

/**
 * Six-digit verification code input with auto-advance, backspace and paste support.
 */
export default function CodeInput({ onChange, onComplete, disabled = false, invalid = false }) {
  const [digits, setDigits] = useState(["", "", "", "", "", ""]);
  const refs = useRef([]);
  const completedRef = useRef("");

  useEffect(() => {
    const code = digits.join("");
    onChange?.(code);
    if (code.length === 6 && completedRef.current !== code) {
      completedRef.current = code;
      onComplete?.(code);
    }
    if (code.length < 6) completedRef.current = "";
  }, [digits, onChange, onComplete]);

  const write = (index, raw) => {
    const cleaned = (raw || "").replace(/\D/g, "");
    if (!cleaned) {
      setDigits((prev) => prev.map((d, i) => (i === index ? "" : d)));
      return;
    }
    setDigits((prev) => {
      const next = [...prev];
      cleaned.split("").forEach((char, offset) => {
        if (index + offset < 6) next[index + offset] = char;
      });
      return next;
    });
    const focusAt = Math.min(index + cleaned.length, 5);
    refs.current[focusAt]?.focus();
  };

  const handleKeyDown = (index, event) => {
    if (event.key === "Backspace" && !digits[index] && index > 0) {
      refs.current[index - 1]?.focus();
    }
    if (event.key === "ArrowLeft" && index > 0) refs.current[index - 1]?.focus();
    if (event.key === "ArrowRight" && index < 5) refs.current[index + 1]?.focus();
  };

  const handlePaste = (event) => {
    const pasted = event.clipboardData?.getData("text")?.replace(/\D/g, "").slice(0, 6);
    if (!pasted) return;
    event.preventDefault();
    const next = ["", "", "", "", "", ""];
    pasted.split("").forEach((char, i) => {
      next[i] = char;
    });
    setDigits(next);
    refs.current[Math.min(pasted.length, 5)]?.focus();
  };

  return (
    <div className="flex items-center justify-between gap-2" onPaste={handlePaste}>
      {digits.map((digit, index) => (
        <input
          key={index}
          ref={(node) => {
            refs.current[index] = node;
          }}
          value={digit}
          onChange={(event) => write(index, event.target.value)}
          onKeyDown={(event) => handleKeyDown(index, event)}
          onFocus={(event) => event.target.select()}
          disabled={disabled}
          inputMode="numeric"
          autoComplete={index === 0 ? "one-time-code" : "off"}
          maxLength={1}
          aria-label={`Digit ${index + 1}`}
          className={`glass-field h-14 w-full rounded-2xl text-center text-xl font-medium tracking-wide ${
            invalid ? "!border-red-400/60" : ""
          }`}
        />
      ))}
    </div>
  );
}