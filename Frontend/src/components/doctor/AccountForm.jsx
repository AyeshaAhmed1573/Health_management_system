import { useState } from 'react';
import { validatePassword } from '@/lib/validators';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Lock, ChevronLeft, CheckCircle, Info, AlertCircle, Eye, EyeOff} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export function AccountForm({
  formData,
  updateFormData,
  onSubmit,
  onPrevious,
  error,
  loading,
}) {

  const passwordError = formData.password ? validatePassword(formData.password) : '';

    const { toast } = useToast();

      const [showPassword, setShowPassword] = useState(false);
      const [showConfirm, setShowConfirm] = useState(false);

  const handleSubmitClick = () => {
    const message = !formData.password
      ? 'Please enter a password.'
      : passwordError
      ? passwordError
      : formData.password !== formData.confirmPassword
      ? 'Passwords do not match.'
      : '';

    if (message) {
      toast({
        title: 'Please check your password',
        description: message,
        variant: 'destructive',
      });
      return;
    }

    onSubmit();
  };

  return (
    <div className="space-y-6">
      <div className="mb-8">
        <h3 className="text-2xl font-bold mb-2" style={{ color: '#2F3A40' }}>
          Account Setup
        </h3>
        <p className="text-base" style={{ color: '#7A8A92' }}>
          Set up your password to secure your account
        </p>
      </div>

      <div className="space-y-5">
        {/* Password */}
        <div className="space-y-2">
          <Label htmlFor="password" className="flex items-center gap-2 text-sm font-medium" style={{ color: '#2F3A40' }}>
            <Lock className="w-4 h-4" style={{ color: '#6FB3B5' }} />
            Password
          </Label>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Create a strong password"
              value={formData.password}
              onChange={(e) => updateFormData({ password: e.target.value })}
              className="h-12 text-base pr-12"
              style={{ borderColor: '#DCE8EE', borderWidth: '1px' }}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-3 top-1/2 -translate-y-1/2"
              style={{ color: '#7A8A92' }}
            >
              {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
          {passwordError ? (
            <p className="text-sm flex items-center gap-2 mt-2" style={{ color: '#C97B63' }}>
              <Info className="w-4 h-4" />
              {passwordError}
            </p>
          ) : (
            <p className="text-sm flex items-center gap-2 mt-2" style={{ color: '#7A8A92' }}>
              <Info className="w-4 h-4" />
              Use at least 8 characters with a mix of letters, numbers, and symbols
            </p>
          )}
        </div>

        {/* Confirm Password */}
        <div className="space-y-2">
          <Label htmlFor="confirmPassword" className="flex items-center gap-2 text-sm font-medium" style={{ color: '#2F3A40' }}>
            <Lock className="w-4 h-4" style={{ color: '#6FB3B5' }} />
            Confirm Password
          </Label>
          <div className="relative">
            <Input
              id="confirmPassword"
              type={showConfirm ? 'text' : 'password'}
              placeholder="Re-enter your password"
              value={formData.confirmPassword}
              onChange={(e) => updateFormData({ confirmPassword: e.target.value })}
              className="h-12 text-base pr-12"
              style={{ borderColor: '#DCE8EE', borderWidth: '1px' }}
            />
            <button
              type="button"
              onClick={() => setShowConfirm(!showConfirm)}
              aria-label={showConfirm ? 'Hide password' : 'Show password'}
              className="absolute right-3 top-1/2 -translate-y-1/2"
              style={{ color: '#7A8A92' }}
            >
              {showConfirm ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
          {formData.password &&
            formData.confirmPassword &&
            formData.password !== formData.confirmPassword && (
              <p className="text-sm text-red-600 flex items-center gap-2 mt-2">
                <Info className="w-4 h-4" />
                Passwords do not match
              </p>
            )}
        </div>

        {error && (
          <div className="flex items-center gap-2 text-red-600 text-sm bg-red-50 p-3 rounded-lg">
            <AlertCircle className="w-4 h-4" />
            {error}
          </div>
        )}

        {/* Information Panel */}
        <div className="border rounded-xl p-5 mt-8" style={{ backgroundColor: '#DCE8EE', borderColor: '#9BD3D5', borderWidth: '1px' }}>
          <div className="flex items-start gap-3">
            <CheckCircle className="w-6 h-6 flex-shrink-0 mt-0.5" style={{ color: '#6FB3B5' }} />
            <div className="text-sm">
              <p className="font-semibold text-base mb-3" style={{ color: '#2F3A40' }}>
                Before you submit:
              </p>
              <ul className="space-y-2" style={{ color: '#2F3A40' }}>
                <li className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full flex-shrink-0 mt-2" style={{ backgroundColor: '#6FB3B5' }}></span>
                  <span>All information provided is accurate and complete</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full flex-shrink-0 mt-2" style={{ backgroundColor: '#6FB3B5' }}></span>
                  <span>All uploaded documents are valid and authentic</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full flex-shrink-0 mt-2" style={{ backgroundColor: '#6FB3B5' }}></span>
                  <span>Your account will be under "Pending Approval" status</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full flex-shrink-0 mt-2" style={{ backgroundColor: '#6FB3B5' }}></span>
                  <span>Admin verification is required before you can consult</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Buttons */}
      <div className="flex justify-between pt-6">
        <Button
          onClick={onPrevious}
          variant="outline"
          className="px-10 h-12 text-base font-medium rounded-lg shadow-sm hover:opacity-80 transition-opacity"
          style={{ borderColor: '#DCE8EE', color: '#2F3A40', borderWidth: '1px' }}
        >
          <ChevronLeft className="w-4 h-4 mr-2" />
          Previous
        </Button>
                <Button
          onClick={handleSubmitClick}
          disabled={loading}
          className="text-white px-10 h-12 text-base font-medium rounded-lg shadow-md disabled:opacity-50 disabled:cursor-not-allowed hover:opacity-90 transition-opacity"
          style={{ backgroundColor: '#6FB3B5' }}
        >
          {loading ? 'Submitting...' : 'Submit for Verification'}
        </Button>
      </div>
    </div>
  );
}