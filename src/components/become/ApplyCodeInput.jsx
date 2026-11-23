import { useEffect, useRef } from "react";

export default function ApplyCodeInput({ value = "", onChange, onComplete, disabled, invalid }) {
  const refs = useRef([]);
  const digits = value.split("");

  const handleChange = (index, raw) => {
    const digit = raw.replace(/\D/g, "").slice(-1);
    const chars = value.split("");
    while (chars.length < 6) chars.push("");
    chars[index] = digit;
    const joined = chars.join("").replace(/\s/g, "").slice(0, 6);
    onChange(joined);
    if (digit && index < 5) refs.current[index + 1]?.focus();
    if (joined.length === 6) onComplete?.(joined);
  };

  const handleKeyDown = (index, event) => {
    if (event.key === "Backspace" && !digits[index] && index > 0) {
      refs.current[index - 1]?.focus();
    }
    if (event.key === "ArrowLeft" && index > 0) refs.current[index - 1]?.focus();
    if (event.key === "ArrowRight" && index < 5) refs.current[index + 1]?.focus();
  };

  const handlePaste = (event) => {
    event.preventDefault();
    const pasted = event.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!pasted) return;
    onChange(pasted);
    refs.current[Math.min(pasted.length, 5)]?.focus();
    if (pasted.length === 6) onComplete?.(pasted);
  };

  useEffect(() => {
    if (!disabled) refs.current[0]?.focus();
  }, [disabled]);

  return (
    <div className="flex justify-center gap-2">
      {Array.from({ length: 6 }).map((_, index) => (
        <input
          key={index}
          ref={(node) => {
            refs.current[index] = node;
          }}
          value={digits[index] || ""}
          onChange={(event) => handleChange(index, event.target.value)}
          onKeyDown={(event) => handleKeyDown(index, event)}
          onPaste={handlePaste}
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={1}
          disabled={disabled}
          aria-label={`Digit ${index + 1}`}
          className={`h-[54px] w-[46px] rounded-xl border bg-white text-center text-[20px] font-semibold text-[#1a202c] outline-none transition sm:w-[52px] ${
            invalid
              ? "border-[#e53e3e] focus:border-[#e53e3e]"
              : "border-[#e2e8f0] focus:border-[#111] focus:ring-2 focus:ring-[#111]/10"
          }`}
        />
      ))}
    </div>
  );
}