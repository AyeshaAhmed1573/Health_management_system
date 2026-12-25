import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/lib/authContext';
import { useLocation } from 'wouter';
import { useToast } from '@/hooks/use-toast';
import {
  ShoppingCart, Trash2, Plus, Minus, ArrowLeft, Bell,
  Truck, CreditCard, MapPin, Clock, ShieldCheck, CheckCircle
} from 'lucide-react';

export default function Cart() {
  const { token, user } = useAuth();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: cartData, isLoading } = useQuery({
    queryKey: ['cart'],
    queryFn: async () => {
      if (!token) return null;
      const response = await fetch('http://localhost:3000/api/marketplace/cart', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (!response.ok) throw new Error('Failed to fetch cart');
      return response.json();
    },
    enabled: !!token,
  });

  const updateQuantityMutation = useMutation({
    mutationFn: async ({ itemId, quantity }) => {
      const response = await fetch(`http://localhost:3000/api/marketplace/cart/${itemId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ quantity }),
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['cart']);
    },
  });

  const removeItemMutation = useMutation({
    mutationFn: async (itemId) => {
      const response = await fetch(`http://localhost:3000/api/marketplace/cart/${itemId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['cart']);
      toast({
        title: 'Item Removed',
        description: 'Item has been removed from cart',
      });
    },
  });

  const clearCartMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch('http://localhost:3000/api/marketplace/cart', {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['cart']);
      toast({
        title: 'Cart Cleared',
        description: 'All items have been removed from cart',
      });
    },
  });

  if (!token) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <ShoppingCart className="w-24 h-24 text-gray-300 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-800 mb-2">Please Login</h2>
          <p className="text-gray-500 mb-4">You need to login to view your cart</p>
          <button
            onClick={() => setLocation('/patient-login')}
            className="px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition"
          >
            Login
          </button>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  const cart = cartData?.data;
  const items = cart?.items || [];

  return (
    <div className="min-h-screen bg-gray-50 pb-32">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <button
                onClick={() => setLocation('/marketplace')}
                className="p-2 hover:bg-gray-100 rounded-full"
              >
                <ArrowLeft className="w-5 h-5 text-gray-600" />
              </button>
              <h1 className="text-lg font-semibold text-gray-800">Shopping Cart</h1>
            </div>
            <button className="p-2 hover:bg-gray-100 rounded-full">
              <Bell className="w-5 h-5 text-gray-600" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-4 space-y-4">
        {items.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center shadow-sm">
            <ShoppingCart className="w-24 h-24 text-gray-300 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-800 mb-2">Your cart is empty</h2>
            <p className="text-gray-500 mb-6">Add some items to get started</p>
            <button
              onClick={() => setLocation('/marketplace')}
              className="px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition"
            >
              Browse Products
            </button>
          </div>
        ) : (
          <>
            {/* Cart Items */}
            <div className="space-y-3">
              {items.map((item) => (
                <div
                  key={item._id}
                  className="bg-white rounded-xl p-4 shadow-sm flex items-center space-x-4"
                >
                  <div className="w-20 h-20 bg-gradient-to-br from-gray-100 to-gray-200 rounded-lg flex items-center justify-center flex-shrink-0">
                    <ShoppingCart className="w-8 h-8 text-gray-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-gray-800 truncate">{item.name}</h3>
                    <p className="text-sm text-gray-500">
                      {item.type === 'product' ? 'Product' : item.type === 'lab_test' ? 'Lab Test' : 'Lab Package'}
                    </p>
                    {item.prescriptionRequired && (
                      <span className="inline-block mt-1 text-xs bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full">
                        Prescription Required
                      </span>
                    )}
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => updateQuantityMutation.mutate({ itemId: item._id, quantity: Math.max(1, item.quantity - 1) })}
                      className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition"
                    >
                      <Minus className="w-4 h-4 text-gray-600" />
                    </button>
                    <span className="w-8 text-center font-medium">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantityMutation.mutate({ itemId: item._id, quantity: item.quantity + 1 })}
                      className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition"
                    >
                      <Plus className="w-4 h-4 text-gray-600" />
                    </button>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-gray-800">PKR {item.totalPrice.toFixed(2)}</div>
                    <div className="text-sm text-gray-500">PKR {item.unitPrice.toFixed(2)} each</div>
                  </div>
                  <button
                    onClick={() => removeItemMutation.mutate(item._id)}
                    className="p-2 hover:bg-red-50 rounded-full transition"
                  >
                    <Trash2 className="w-5 h-5 text-red-500" />
                  </button>
                </div>
              ))}
            </div>

            {/* Order Summary */}
            <div className="bg-white rounded-2xl p-6 shadow-sm space-y-4">
              <h2 className="text-lg font-semibold text-gray-800">Order Summary</h2>
              <div className="space-y-2">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>
                  <span>PKR {(cart?.subtotal || 0).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Delivery Fee</span>
                  <span>PKR {(cart?.deliveryFee || 0).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Home Collection Fee</span>
                  <span>PKR {(cart?.homeCollectionFee || 0).toFixed(2)}</span>
                </div>
                <div className="border-t pt-2 flex justify-between text-lg font-bold text-gray-800">
                  <span>Total</span>
                  <span>PKR {(cart?.totalAmount || 0).toFixed(2)}</span>
                </div>
              </div>
            </div>

            {/* Delivery Info */}
            <div className="bg-white rounded-2xl p-6 shadow-sm space-y-4">
              <h2 className="text-lg font-semibold text-gray-800">Delivery Information</h2>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center space-x-3 p-3 bg-blue-50 rounded-xl">
                  <Truck className="w-5 h-5 text-blue-600" />
                  <div>
                    <p className="text-sm font-medium text-gray-800">Free Delivery</p>
                    <p className="text-xs text-gray-500">On orders above PKR 50</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3 p-3 bg-green-50 rounded-xl">
                  <Clock className="w-5 h-5 text-green-600" />
                  <div>
                    <p className="text-sm font-medium text-gray-800">Fast Delivery</p>
                    <p className="text-xs text-gray-500">Within 2-3 days</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3 p-3 bg-purple-50 rounded-xl">
                  <ShieldCheck className="w-5 h-5 text-purple-600" />
                  <div>
                    <p className="text-sm font-medium text-gray-800">Secure Payment</p>
                    <p className="text-xs text-gray-500">100% protected</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3 p-3 bg-orange-50 rounded-xl">
                  <MapPin className="w-5 h-5 text-orange-600" />
                  <div>
                    <p className="text-sm font-medium text-gray-800">Track Order</p>
                    <p className="text-xs text-gray-500">Real-time updates</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Payment Methods */}
            <div className="bg-white rounded-2xl p-6 shadow-sm space-y-4">
              <h2 className="text-lg font-semibold text-gray-800">Payment Methods</h2>
              <div className="flex space-x-3">
                <div className="flex-1 p-4 border-2 border-blue-500 bg-blue-50 rounded-xl text-center">
                  <CreditCard className="w-6 h-6 text-blue-600 mx-auto mb-2" />
                  <p className="text-sm font-medium text-gray-800">Card</p>
                </div>
                <div className="flex-1 p-4 border-2 border-gray-200 rounded-xl text-center hover:border-gray-300 cursor-pointer">
                  <span className="text-2xl mb-2 block">💵</span>
                  <p className="text-sm font-medium text-gray-800">Cash on Delivery</p>
                </div>
              </div>
            </div>
          </>
        )}
      </main>

      {/* Bottom Action Bar */}
      {items.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t shadow-lg p-4">
          <div className="max-w-7xl mx-auto flex space-x-3">
            <button
              onClick={() => clearCartMutation.mutate()}
              className="px-6 py-3 bg-red-100 text-red-600 rounded-xl font-semibold hover:bg-red-200 transition"
            >
              Clear Cart
            </button>
            <button
              onClick={() => setLocation('/checkout')}
              className="flex-1 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition flex items-center justify-center space-x-2"
            >
              <span>Proceed to Checkout</span>
              <span className="bg-white/20 px-2 py-0.5 rounded-full text-sm">PKR {(cart?.totalAmount || 0).toFixed(2)}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
