import { useEffect, useRef } from "react";
import { cn } from "../../../lib/utils";
import { AUTH_CONFIG } from "../data/authConfig";

/*
  One box per digit. Supports typing, backspace, arrow keys and pasting the full code.
  onComplete(code) runs when the last digit is entered.
  busy: read-only while a code is being checked (keeps focus, unlike disabled).
  With autoFocus, focus returns to the first box whenever the code is cleared.
*/
export function OtpInput({
  value,
  onChange,
  onComplete,
  length = AUTH_CONFIG.codeLength,
  disabled = false,
  busy = false,
  invalid = false,
  autoFocus = false,
  label = "Verification code",
  describedById,
}) {
  const inputs = useRef([]);
  const digits = Array.from({ length }, (_, index) => value[index] ?? "");

  useEffect(() => {
    if (autoFocus && !disabled && !busy && value === "") inputs.current[0]?.focus();
  }, [autoFocus, busy, disabled, value]);

  function focusBox(index) {
    const box = inputs.current[Math.max(0, Math.min(length - 1, index))];
    box?.focus();
    box?.select();
  }

  function update(nextDigits) {
    const next = nextDigits.join("").slice(0, length);
    onChange(next);
    if (next.length === length) onComplete?.(next);
  }

  function handleChange(index, event) {
    const typed = event.target.value.replace(/\D/g, "");
    if (!typed) return;
    const next = [...digits];
    typed
      .slice(0, length - index)
      .split("")
      .forEach((digit, offset) => {
        next[index + offset] = digit;
      });
    update(next);
    focusBox(index + typed.length);
  }

  function handleKeyDown(index, event) {
    if (event.key === "Backspace") {
      event.preventDefault();
      const next = [...digits];
      if (next[index]) {
        next[index] = "";
      } else if (index > 0) {
        next[index - 1] = "";
        focusBox(index - 1);
      }
      onChange(next.join(""));
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      focusBox(index - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      focusBox(index + 1);
    }
  }

  function handlePaste(event) {
    const pasted = event.clipboardData.getData("text").replace(/\D/g, "").slice(0, length);
    if (!pasted) return;
    event.preventDefault();
    update(pasted.split(""));
    focusBox(pasted.length);
  }

  return (
    <div
      role="group"
      aria-label={label}
      aria-describedby={describedById}
      className="flex justify-between gap-2 sm:gap-3"
    >
      {digits.map((digit, index) => (
        <input
          key={index}
          ref={(element) => {
            inputs.current[index] = element;
          }}
          value={digit}
          onChange={(event) => handleChange(index, event)}
          onKeyDown={(event) => handleKeyDown(index, event)}
          onPaste={handlePaste}
          onFocus={(event) => event.target.select()}
          inputMode="numeric"
          autoComplete={index === 0 ? "one-time-code" : "off"}
          maxLength={length}
          disabled={disabled}
          readOnly={busy}
          aria-label={`Digit ${index + 1} of ${length}`}
          aria-invalid={invalid || undefined}
          className={cn(
            "aspect-square w-full max-w-14 min-w-0 rounded-xl border border-line-strong bg-surface text-center font-mono text-xl font-semibold text-ink transition-colors focus:border-brand focus:ring-4 focus:ring-brand/15 focus:outline-none disabled:opacity-50",
            digit && "border-ink/30",
            invalid && "border-danger focus:ring-danger/15",
          )}
        />
      ))}
    </div>
  );
}
