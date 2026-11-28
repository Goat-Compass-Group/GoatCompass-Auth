import { useRef, type ClipboardEvent, type KeyboardEvent } from 'react';

/**
 * Mã OTP thành 6 ô số: gõ tự nhảy ô, Backspace lùi ô, dán cả mã thì điền hết, mũi tên trái/phải di chuyển.
 * Ô đầu có autocomplete="one-time-code" để điện thoại gợi ý mã từ email/SMS.
 */
export function OtpInput({ value, onChange, length = 6, invalid = false, describedBy }: {
  value: string;
  onChange: (value: string) => void;
  length?: number;
  invalid?: boolean;
  describedBy?: string;
}) {
  const inputs = useRef<Array<HTMLInputElement | null>>([]);
  const digits = Array.from({ length }, (_, i) => value[i] ?? '');

  const focus = (index: number) => inputs.current[Math.max(0, Math.min(length - 1, index))]?.focus();

  const setAt = (index: number, digit: string) => {
    const next = digits.slice();
    next[index] = digit;
    onChange(next.join('').slice(0, length));
  };

  const fill = (text: string, from: number) => {
    const clean = text.replace(/\D/g, '');
    if (!clean) return;
    const next = digits.slice();
    for (let i = 0; i < clean.length && from + i < length; i++) next[from + i] = clean[i];
    onChange(next.join('').slice(0, length));
    focus(from + clean.length);
  };

  const onKeyDown = (index: number) => (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Backspace' && !digits[index] && index > 0) {
      event.preventDefault();
      setAt(index - 1, '');
      focus(index - 1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      focus(index - 1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      focus(index + 1);
    }
  };

  const onPaste = (index: number) => (event: ClipboardEvent<HTMLInputElement>) => {
    event.preventDefault();
    fill(event.clipboardData.getData('text'), index);
  };

  return (
    <div className="otp" role="group" aria-label={`Mã xác thực ${length} chữ số`} aria-invalid={invalid} aria-describedby={describedBy}>
      {digits.map((digit, index) => (
        <input
          key={index}
          ref={(el) => {
            inputs.current[index] = el;
          }}
          value={digit}
          placeholder=" "
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={length}
          autoComplete={index === 0 ? 'one-time-code' : 'off'}
          autoFocus={index === 0}
          aria-label={`Chữ số ${index + 1}`}
          onKeyDown={onKeyDown(index)}
          onPaste={onPaste(index)}
          onFocus={(e) => e.target.select()}
          onChange={(e) => {
            const typed = e.target.value.replace(/\D/g, '');
            if (typed.length > 1) fill(typed, index); // tự điền mã (one-time-code) hoặc gõ nhanh
            else {
              setAt(index, typed);
              if (typed) focus(index + 1);
            }
          }}
        />
      ))}
    </div>
  );
}
