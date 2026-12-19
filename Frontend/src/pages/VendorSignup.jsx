import { useState } from 'react';
import { useLocation } from 'wouter';
import { useAuth } from '@/lib/authContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { validateEmail, validatePassword, validatePhone, validateAnyPhone, validateLicense } from '@/lib/validators';
import { useFieldValidation } from '@/hooks/use-field-validation';

const VENDOR_RULES = {
  ownerEmail: (value) => validateEmail(value),
  ownerPhone: (value) => validatePhone(value),
  ownerPassword: (value) => validatePassword(value),
  licenseNumber: (value) => validateLicense(value),
  contactPhone: (value) => validateAnyPhone(value),
  contactEmail: (value) => (value ? validateEmail(value) : ''),
};

export default function VendorSignup() {
  const [, setLocation] = useLocation();
  const { marketplaceVendorLogin } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);

  const [ownerData, setOwnerData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
  });

  const [vendorData, setVendorData] = useState({
    businessName: '',
    type: '',
    licenseNumber: '',
    description: '',
    address: {
      street: '',
      city: '',
      province: '',
      postalCode: '',
    },
    city: '',
    serviceArea: '',
    contactInfo: {
      phone: '',
      email: '',
    },
    operatingHours: {
      monday: { open: '09:00', close: '17:00', closed: false },
      tuesday: { open: '09:00', close: '17:00', closed: false },
      wednesday: { open: '09:00', close: '17:00', closed: false },
      thursday: { open: '09:00', close: '17:00', closed: false },
      friday: { open: '09:00', close: '17:00', closed: false },
      saturday: { open: '09:00', close: '14:00', closed: false },
      sunday: { open: 'closed', closed: true },
    },
    deliveryAvailable: false,
    deliveryAreas: '',
    homeCollectionAvailable: false,
    homeCollectionFee: 0,
  });

  const { errors, validateField, validateAll } = useFieldValidation(VENDOR_RULES);

  const mergedForm = () => ({
    ownerEmail: ownerData.email,
    ownerPhone: ownerData.phone,
    ownerPassword: ownerData.password,
    licenseNumber: vendorData.licenseNumber,
    contactPhone: vendorData.contactInfo.phone,
    contactEmail: vendorData.contactInfo.email,
  });

  const handleOwnerChange = (field, value) => {
    const next = { ...ownerData, [field]: value };
    setOwnerData(next);
    const key = field === 'email' ? 'ownerEmail' : field === 'phone' ? 'ownerPhone' : field === 'password' ? 'ownerPassword' : null;
    if (key) validateField(key, value, mergedForm());
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const allErrors = validateAll(mergedForm());
    const firstError = Object.values(allErrors)[0];

    if (firstError) {
      toast({
        title: 'Please check the form',
        description: firstError,
        variant: 'destructive',
      });
      return;
    }

    setLoading(true);

    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';
      const response = await fetch(`${apiUrl}/vendors/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          vendorData: {
            ...vendorData,
            serviceArea: vendorData.serviceArea.split(',').map(s => s.trim()),
            deliveryAreas: vendorData.deliveryAreas ? vendorData.deliveryAreas.split(',').map(s => s.trim()) : [],
          },
          ownerData,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Registration failed');
      }

      toast({
        title: 'Registration Successful',
        description: 'Your vendor registration has been submitted for approval.',
      });

      // Auto-login after registration
      const loginResult = await marketplaceVendorLogin(ownerData.email, ownerData.password);
      if (loginResult.success) {
        setLocation('/vendor/dashboard');
      } else {
        setLocation('/vendor-login');
      }
    } catch (error) {
      toast({
        title: 'Registration Failed',
        description: error.message,
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4">
      <Card className="w-full max-w-2xl">
        <CardContent className="p-6">
          <h2 className="text-2xl font-bold mb-2">Vendor Registration</h2>
          <p className="text-gray-600 mb-6">
            Register your pharmacy or laboratory as a vendor on our marketplace
          </p>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Owner Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Owner Information</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="ownerName">Full Name</Label>
                  <Input
                    id="ownerName"
                    value={ownerData.name}
                    onChange={(e) => setOwnerData({ ...ownerData, name: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="ownerEmail">Email</Label>
                  <Input
                    id="ownerEmail"
                    type="email"
                    value={ownerData.email}
                    onChange={(e) => handleOwnerChange('email', e.target.value)}
                    onBlur={() => validateField('ownerEmail', ownerData.email, mergedForm())}
                    required
                  />
                  {errors.ownerEmail && (
                    <p className="text-sm" style={{ color: '#C97B63' }}>{errors.ownerEmail}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="ownerPhone">Phone</Label>
                  <Input
                    id="ownerPhone"
                    placeholder="0300xxxxxxx"
                    maxLength={11}
                    value={ownerData.phone}
                    onChange={(e) => handleOwnerChange('phone', e.target.value)}
                    onBlur={() => validateField('ownerPhone', ownerData.phone, mergedForm())}
                  />
                  {errors.ownerPhone && (
                    <p className="text-sm" style={{ color: '#C97B63' }}>{errors.ownerPhone}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="ownerPassword">Password</Label>
                  <Input
                    id="ownerPassword"
                    type="password"
                    value={ownerData.password}
                    onChange={(e) => handleOwnerChange('password', e.target.value)}
                    onBlur={() => validateField('ownerPassword', ownerData.password, mergedForm())}
                    required
                  />
                  {errors.ownerPassword ? (
                    <p className="text-sm" style={{ color: '#C97B63' }}>{errors.ownerPassword}</p>
                  ) : (
                    <p className="text-sm" style={{ color: '#7A8A92' }}>
                      At least 8 characters with uppercase, lowercase, a number and a special character.
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Vendor Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Business Information</h3>
              <div className="space-y-2">
                <Label htmlFor="businessName">Business Name</Label>
                <Input
                  id="businessName"
                  value={vendorData.businessName}
                  onChange={(e) => setVendorData({ ...vendorData, businessName: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="vendorType">Vendor Type</Label>
                <Select
                  value={vendorData.type}
                  onValueChange={(value) => setVendorData({ ...vendorData, type: value })}
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select vendor type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pharmacy">Pharmacy</SelectItem>
                    <SelectItem value="laboratory">Laboratory</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="licenseNumber">License Number</Label>
                <Input
                  id="licenseNumber"
                  value={vendorData.licenseNumber}
                  onChange={(e) => {
                    setVendorData({ ...vendorData, licenseNumber: e.target.value });
                    validateField('licenseNumber', e.target.value, mergedForm());
                  }}
                  onBlur={() => validateField('licenseNumber', vendorData.licenseNumber, mergedForm())}
                  required
                />
                {errors.licenseNumber && (
                  <p className="text-sm" style={{ color: '#C97B63' }}>{errors.licenseNumber}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={vendorData.description}
                  onChange={(e) => setVendorData({ ...vendorData, description: e.target.value })}
                  rows={3}
                />
              </div>
            </div>

            {/* Address */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Address</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="street">Street</Label>
                  <Input
                    id="street"
                    value={vendorData.address.street}
                    onChange={(e) => setVendorData({
                      ...vendorData,
                      address: { ...vendorData.address, street: e.target.value }
                    })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="city">City</Label>
                  <Input
                    id="city"
                    value={vendorData.address.city}
                    onChange={(e) => setVendorData({
                      ...vendorData,
                      address: { ...vendorData.address, city: e.target.value },
                      city: e.target.value
                    })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="province">Province</Label>
                  <Input
                    id="province"
                    value={vendorData.address.province}
                    onChange={(e) => setVendorData({
                      ...vendorData,
                      address: { ...vendorData.address, province: e.target.value }
                    })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="postalCode">Postal Code</Label>
                  <Input
                    id="postalCode"
                    value={vendorData.address.postalCode}
                    onChange={(e) => setVendorData({
                      ...vendorData,
                      address: { ...vendorData.address, postalCode: e.target.value }
                    })}
                  />
                </div>
              </div>
            </div>

            {/* Contact Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Contact Information</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="contactPhone">Phone</Label>
                  <Input
                    id="contactPhone"
                    placeholder="02134940737"
                    maxLength={11}
                    value={vendorData.contactInfo.phone}
                    onChange={(e) => {
                      setVendorData({
                        ...vendorData,
                        contactInfo: { ...vendorData.contactInfo, phone: e.target.value }
                      });
                      validateField('contactPhone', e.target.value, mergedForm());
                    }}
                    onBlur={() => validateField('contactPhone', vendorData.contactInfo.phone, mergedForm())}
                  />
                  {errors.contactPhone && (
                    <p className="text-sm" style={{ color: '#C97B63' }}>{errors.contactPhone}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contactEmail">Email</Label>
                  <Input
                    id="contactEmail"
                    type="email"
                    value={vendorData.contactInfo.email}
                    onChange={(e) => {
                      setVendorData({
                        ...vendorData,
                        contactInfo: { ...vendorData.contactInfo, email: e.target.value }
                      });
                      validateField('contactEmail', e.target.value, mergedForm());
                    }}
                    onBlur={() => validateField('contactEmail', vendorData.contactInfo.email, mergedForm())}
                  />
                  {errors.contactEmail && (
                    <p className="text-sm" style={{ color: '#C97B63' }}>{errors.contactEmail}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Service Area */}
            <div className="space-y-2">
              <Label htmlFor="serviceArea">Service Areas (comma-separated)</Label>
              <Input
                id="serviceArea"
                value={vendorData.serviceArea}
                onChange={(e) => setVendorData({ ...vendorData, serviceArea: e.target.value })}
                placeholder="e.g., Manhattan, Brooklyn, Queens"
              />
            </div>

            {/* Type-specific fields */}
            {vendorData.type === 'pharmacy' && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Pharmacy Settings</h3>
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="deliveryAvailable"
                    checked={vendorData.deliveryAvailable}
                    onChange={(e) => setVendorData({ ...vendorData, deliveryAvailable: e.target.checked })}
                    className="w-4 h-4"
                  />
                  <Label htmlFor="deliveryAvailable">Delivery Available</Label>
                </div>
                {vendorData.deliveryAvailable && (
                  <div className="space-y-2">
                    <Label htmlFor="deliveryAreas">Delivery Areas (comma-separated)</Label>
                    <Input
                      id="deliveryAreas"
                      value={vendorData.deliveryAreas}
                      onChange={(e) => setVendorData({ ...vendorData, deliveryAreas: e.target.value })}
                      placeholder="e.g., Manhattan, Brooklyn"
                    />
                  </div>
                )}
              </div>
            )}

            {vendorData.type === 'laboratory' && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Laboratory Settings</h3>
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="homeCollectionAvailable"
                    checked={vendorData.homeCollectionAvailable}
                    onChange={(e) => setVendorData({ ...vendorData, homeCollectionAvailable: e.target.checked })}
                    className="w-4 h-4"
                  />
                  <Label htmlFor="homeCollectionAvailable">Home Collection Available</Label>
                </div>
                {vendorData.homeCollectionAvailable && (
                  <div className="space-y-2">
                    <Label htmlFor="homeCollectionFee">Home Collection Fee ($)</Label>
                    <Input
                      id="homeCollectionFee"
                      type="number"
                      value={vendorData.homeCollectionFee}
                      onChange={(e) => setVendorData({ ...vendorData, homeCollectionFee: parseFloat(e.target.value) })}
                    />
                  </div>
                )}
              </div>
            )}

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Registering...' : 'Register Vendor'}
            </Button>
          </form>

          <p className="text-sm text-center mt-4" style={{ color: '#7A8A92' }}>
            Already have an account?{' '}
            <a href="/vendor-login" style={{ color: '#6FB3B5', fontWeight: 600, textDecoration: 'none' }}>
              Sign in →
            </a>
          </p>

        </CardContent>
      </Card>
    </div>
  );
}
