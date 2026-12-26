import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { Input } from '@/components/ui/input';

// Password field with a show/hide eye toggle, matching the patient login pattern.
// Password is hidden by default; each instance toggles independently.
export function PasswordInput({ className, iconClassName = 'h-[18px] w-[18px]', ...props }) {
  const [show, setShow] = useState(false);

  return (
    <div className="relative">
      <Input
        {...props}
        type={show ? 'text' : 'password'}
        className={className}
      />
      <button
        type="button"
        onClick={() => setShow((v) => !v)}
        aria-label={show ? 'Hide password' : 'Show password'}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
      >
        {show ? <EyeOff className={iconClassName} /> : <Eye className={iconClassName} />}
      </button>
    </div>
  );
}
