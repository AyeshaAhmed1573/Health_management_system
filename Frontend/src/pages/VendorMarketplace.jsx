import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/lib/authContext';
import { useLocation, useParams } from 'wouter';
import { useToast } from '@/hooks/use-toast';
import { confirmVendorSwitch } from '@/lib/cartGuard';
import ReviewsSection from '@/components/reviews/ReviewsSection';
import {
  Search, Bell, ShoppingCart, User, Heart, Tag, Star,
  Clock, Truck, ShieldCheck, Percent, ChevronRight,
  Store, Beaker, Pill, Package, Sparkles, Grid3X3,
  List, ArrowLeft, MapPin, Phone, Mail, Award
} from 'lucide-react';
import { friendlyError } from '../lib/errors';

const CATEGORIES = {
  pharmacy: [
    { id: 'all', name: 'All', icon: Grid3X3, color: '#6FB3B5' },
    { id: 'medicines', name: 'Medicines', icon: Pill, color: '#4E8C8E' },
    { id: 'supplements', name: 'Supplements', icon: Sparkles, color: '#5C9E7E' },
    { id: 'medical-devices', name: 'Medical Devices', icon: Package, color: '#C97B63' },
    { id: 'personal-care', name: 'Personal Care', icon: Heart, color: '#9BD3D5' },
    { id: 'baby-care', name: 'Baby Care', icon: Store, color: '#7A8A92' },
    { id: 'first-aid', name: 'First Aid', icon: ShieldCheck, color: '#C97B63' },
  ],
  laboratory: [
    { id: 'all', name: 'All', icon: Grid3X3, color: '#6FB3B5' },
    { id: 'blood-tests', name: 'Blood Tests', icon: Beaker, color: '#4E8C8E' },
    { id: 'urine-tests', name: 'Urine Tests', icon: Beaker, color: '#5C9E7E' },
    { id: 'imaging', name: 'Imaging', icon: Package, color: '#C97B63' },
    { id: 'cardiac', name: 'Cardiac', icon: Heart, color: '#9BD3D5' },
    { id: 'diabetes', name: 'Diabetes', icon: Sparkles, color: '#7A8A92' },
    { id: 'health-packages', name: 'Health Packages', icon: Award, color: '#C97B63' },
  ],
};

export default function VendorMarketplace() {
  const { token, user } = useAuth();
  const [, setLocation] = useLocation();
  const { vendorId, vendorType } = useParams();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState('grid');
  const [selectedProduct, setSelectedProduct] = useState(null);

  const isPharmacy = vendorType === 'pharmacy';
  const categories = CATEGORIES[vendorType] || CATEGORIES.pharmacy;

  const { data: cartData } = useQuery({
    queryKey: ['cart'],
    queryFn: async () => {
      if (!token) return null;
      const response = await fetch('http://localhost:3000/api/marketplace/cart', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) throw new Error('Failed to fetch cart');
      return response.json();
    },
    enabled: !!token,
  });
  const cartCount = (cartData?.data?.items || []).reduce((sum, i) => sum + (i.quantity || 1), 0);

  // Fetch vendor info
  const { data: vendorData, isLoading: vendorLoading } = useQuery({
    queryKey: ['vendor-info', vendorId, vendorType],
    queryFn: async () => {
      const endpoint = isPharmacy ? 'pharmacies' : 'laboratories';
      const response = await fetch(`http://localhost:3000/api/${endpoint}/${vendorId}`);
      if (!response.ok) throw new Error('Failed to fetch vendor info');
      return response.json();
    },
  });

  // Fetch vendor products/tests
  const { data: itemsData, isLoading: itemsLoading } = useQuery({
    queryKey: ['vendor-items', vendorId, vendorType, activeCategory, searchQuery],
    queryFn: async () => {
      const endpoint = isPharmacy ? 'pharmacies' : 'laboratories';
      const subEndpoint = isPharmacy ? 'products' : 'tests';
      const response = await fetch(`http://localhost:3000/api/marketplace/${endpoint}/${vendorId}/${subEndpoint}`);
      if (!response.ok) throw new Error('Failed to fetch items');
      return response.json();
    },
  });

  const vendor = vendorData?.data || {};
  const items = itemsData?.data?.[isPharmacy ? 'products' : 'tests'] || [];

  const filteredItems = items.filter(item => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return item.name?.toLowerCase().includes(query) ||
           item.genericName?.toLowerCase().includes(query) ||
           item.description?.toLowerCase().includes(query) ||
           item.category?.toLowerCase().includes(query);
  });

  const addToCart = async (item) => {
    if (!token) {
      toast({
        title: 'Login Required',
        description: 'Please login to add items to cart',
        variant: 'destructive',
      });
      setLocation('/patient-login');
      return;
    }

    try {
      // Callers pass a ready-made cart payload; just normalize vendorId (it may
      // arrive as a populated object or a plain id) and post it as-is.
      const payload = { ...item, vendorId: item.vendorId?._id || item.vendorId };
      if (!(await confirmVendorSwitch(token, payload.vendorId))) return;
      const response = await fetch('http://localhost:3000/api/marketplace/cart', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to add to cart');

      toast({
        title: 'Added to Cart',
        description: 'Item has been added to your cart',
      });
      queryClient.invalidateQueries({ queryKey: ['cart'] });
    } catch (error) {
      toast({
        title: 'Something went wrong',
        description: friendlyError(error, 'Could not add item to cart'),
        variant: 'destructive',
      });
    }
  };

  if (selectedProduct) {
    return <ProductDetail product={selectedProduct} vendor={vendor} onBack={() => setSelectedProduct(null)} onAddToCart={addToCart} />;
  }

  if (vendorLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  const vendorName = isPharmacy ? vendor.pharmacyName : vendor.labName;
  const vendorAddress = vendor.address;
  const vendorRating = vendor.rating?.average || 0;
  const vendorPhone = vendor.contactInfo?.phone;
  const vendorEmail = vendor.contactInfo?.email;

  return (
    <div className="min-h-screen bg-background pb-20">
      {/* Header */}
      <header className="bg-card shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <button
                onClick={() => setLocation(isPharmacy ? '/pharmacy' : '/lab')}
                className="p-2 hover:bg-secondary rounded-full"
              >
                <ArrowLeft className="w-5 h-5 text-muted-foreground" />
              </button>
              <div>
                <h1 className="text-lg font-semibold text-foreground">{vendorName || 'Vendor'}</h1>
                <p className="text-xs text-muted-foreground capitalize">{vendorType} Store</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setLocation('/cart')}
                className="p-2 hover:bg-secondary rounded-full relative"
              >
                <ShoppingCart className="w-5 h-5 text-muted-foreground" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-destructive text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </button>
              <button className="p-2 hover:bg-secondary rounded-full">
                <Bell className="w-5 h-5 text-muted-foreground" />
              </button>
            </div>
          </div>

          {/* Search Bar */}
          <div className="mt-3 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder={`Search ${isPharmacy ? 'medicines' : 'lab tests'}...`}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-secondary rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-4 space-y-6">
        {/* Vendor Info Banner */}
        <section className="bg-gradient-to-r from-primary to-accent rounded-2xl p-6 text-white">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <h2 className="text-2xl font-bold mb-2">{vendorName}</h2>
              <div className="flex items-center space-x-4 text-sm opacity-90 mb-3">
                <div className="flex items-center space-x-1">
                  <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                  <span>{vendorRating.toFixed(1)}</span>
                </div>
                {vendorAddress && (
                  <div className="flex items-center space-x-1">
                    <MapPin className="w-4 h-4" />
                    <span>{vendorAddress.city || 'Unknown'}</span>
                  </div>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {isPharmacy && vendor.deliveryAvailable && (
                  <span className="bg-card/20 px-3 py-1 rounded-full text-xs font-medium flex items-center">
                    <Truck className="w-3 h-3 mr-1" />
                    Delivery Available
                  </span>
                )}
                {!isPharmacy && vendor.homeCollection && (
                  <span className="bg-card/20 px-3 py-1 rounded-full text-xs font-medium flex items-center">
                    <Package className="w-3 h-3 mr-1" />
                    Home Collection
                  </span>
                )}
                <span className="bg-card/20 px-3 py-1 rounded-full text-xs font-medium flex items-center">
                  <ShieldCheck className="w-3 h-3 mr-1" />
                  Verified
                </span>
              </div>
            </div>
            <div className="text-6xl opacity-20">
              {isPharmacy ? '💊' : '🔬'}
            </div>
          </div>
        </section>

        {/* Vendor Contact Info */}
        <section className="bg-card rounded-2xl p-4 shadow-sm">
          <div className="grid grid-cols-2 gap-4">
            {vendorPhone && (
              <div className="flex items-center space-x-3 p-3 bg-background rounded-xl">
                <Phone className="w-5 h-5 text-primary" />
                <div>
                  <p className="text-xs text-muted-foreground">Phone</p>
                  <p className="text-sm font-medium text-foreground">{vendorPhone}</p>
                </div>
              </div>
            )}
            {vendorEmail && (
              <div className="flex items-center space-x-3 p-3 bg-background rounded-xl">
                <Mail className="w-5 h-5 text-primary" />
                <div>
                  <p className="text-xs text-muted-foreground">Email</p>
                  <p className="text-sm font-medium text-foreground">{vendorEmail}</p>
                </div>
              </div>
            )}
            {vendorAddress && (
              <div className="flex items-center space-x-3 p-3 bg-background rounded-xl col-span-2">
                <MapPin className="w-5 h-5 text-primary" />
                <div className="flex-1">
                  <p className="text-xs text-muted-foreground">Address</p>
                  <p className="text-sm font-medium text-foreground">{vendorAddress.street || ''}, {vendorAddress.city || ''}, {vendorAddress.state || ''}</p>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Categories */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-semibold text-foreground">Categories</h2>
          </div>
          <div className="flex space-x-3 overflow-x-auto pb-2 scrollbar-hide">
            {categories.map((category) => {
              const Icon = category.icon;
              return (
                <button
                  key={category.id}
                  onClick={() => setActiveCategory(category.id)}
                  className={`flex flex-col items-center space-y-1 p-3 rounded-xl min-w-[70px] transition-all ${
                    activeCategory === category.id
                      ? 'bg-primary text-white shadow-md'
                      : 'bg-card text-muted-foreground hover:bg-secondary'
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      activeCategory === category.id ? 'bg-card/20' : 'bg-secondary'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-medium">{category.name}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Vendor Deals (if any) */}
        {isPharmacy && (
          <section>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg font-semibold text-foreground">Special Offers</h2>
              <div className="flex items-center space-x-1 text-primary text-sm">
                <Clock className="w-4 h-4" />
                <span>Limited Time</span>
              </div>
            </div>
            <div className="bg-gradient-to-r from-primary to-accent rounded-2xl p-6 text-white relative overflow-hidden">
              <div className="relative z-10">
                <h3 className="text-xl font-bold mb-2">Free Delivery on Orders Above PKR 50</h3>
                <p className="text-sm opacity-90 mb-3">Get your medicines delivered to your doorstep</p>
                <button className="bg-card text-primary px-4 py-2 rounded-full text-sm font-semibold hover:bg-primary/10 transition">
                  Shop Now
                </button>
              </div>
              <div className="absolute right-4 top-1/2 transform -translate-y-1/2 text-6xl opacity-20">
                🚚
              </div>
            </div>
          </section>
        )}

        {/* View Toggle */}
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-foreground">
            {activeCategory === 'all' ? `All ${isPharmacy ? 'Products' : 'Tests'}` : categories.find(c => c.id === activeCategory)?.name}
          </h2>
          <div className="flex space-x-2">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-lg ${viewMode === 'grid' ? 'bg-primary text-white' : 'bg-secondary text-muted-foreground'}`}
            >
              <Grid3X3 className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-lg ${viewMode === 'list' ? 'bg-primary text-white' : 'bg-secondary text-muted-foreground'}`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Products/Tests Grid */}
        {itemsLoading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="text-center py-12">
            <Package className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">No {isPharmacy ? 'products' : 'tests'} found</p>
          </div>
        ) : (
          <div
            className={
              viewMode === 'grid'
                ? 'grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4'
                : 'space-y-3'
            }
          >
            {filteredItems.map((item) => {
              const discount = item.mrp && item.price
                ? Math.round(((item.mrp - item.price) / item.mrp) * 100)
                : 0;
              const hasDiscount = discount > 0;
              const outOfStock = isPharmacy && item.stock <= 0;

              return (
                <div
                  key={item._id}
                  onClick={() => !outOfStock && setSelectedProduct(item)}
                  className={`bg-card rounded-xl shadow-sm hover:shadow-md transition cursor-pointer overflow-hidden ${
                    viewMode === 'list' ? 'flex p-4' : ''
                  } ${outOfStock ? 'opacity-60' : ''}`}
                >
                  {viewMode === 'grid' ? (
                    <>
                      <div className="relative">
                        <div className="aspect-square bg-gradient-to-br from-secondary to-border flex items-center justify-center">
                          {item.images?.[0]?.url ? (
                            <img
                              src={item.images[0].url}
                              alt={item.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <Package className="w-16 h-16 text-muted-foreground" />
                          )}
                        </div>
                        {hasDiscount && (
                          <div className="absolute top-2 left-2 bg-destructive text-white text-xs px-2 py-1 rounded-full font-semibold">
                            {discount}% OFF
                          </div>
                        )}
                        {outOfStock && (
                          <div className="absolute top-2 right-2 bg-foreground text-white text-xs px-2 py-1 rounded-full font-semibold">
                            Out of Stock
                          </div>
                        )}
                        <button className="absolute top-2 right-2 p-1.5 bg-card rounded-full shadow hover:bg-secondary">
                          <Heart className="w-4 h-4 text-muted-foreground" />
                        </button>
                      </div>
                      <div className="p-3">
                        <h3 className="text-sm font-medium text-foreground line-clamp-2 mb-1">
                          {item.name}
                        </h3>
                        <p className="text-xs text-muted-foreground mb-2 line-clamp-1">
                          {item.genericName || item.category}
                        </p>
                        {!isPharmacy && (
                          <p className="text-xs text-muted-foreground mb-2">
                            Results in {item.turnaroundHours}h
                          </p>
                        )}
                        <div className="flex items-center justify-between">
                          <div>
                            <span className="text-lg font-bold text-foreground">PKR {item.price}</span>
                            {hasDiscount && (
                              <span className="text-xs text-muted-foreground line-through ml-1">PKR {item.mrp}</span>
                            )}
                          </div>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              if (!outOfStock) {
                                addToCart({
                                  type: isPharmacy ? 'product' : 'lab_test',
                                  vendorId: item.vendorId._id || item.vendorId,
                                  productId: isPharmacy ? item._id : undefined,
                                  labTestId: !isPharmacy ? item._id : undefined,
                                  name: item.name,
                                  quantity: 1,
                                  unitPrice: item.price,
                                  totalPrice: item.price,
                                  prescriptionRequired: item.requiresPrescription || false,
                                  homeCollection: false,
                                });
                              }
                            }}
                            className={`p-2 rounded-lg transition ${
                              outOfStock
                                ? 'bg-secondary text-muted-foreground cursor-not-allowed'
                                : 'bg-primary text-white hover:bg-primary/90'
                            }`}
                          >
                            <ShoppingCart className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="w-24 h-24 bg-gradient-to-br from-secondary to-border rounded-lg flex items-center justify-center flex-shrink-0">
                        {item.images?.[0]?.url ? (
                          <img
                            src={item.images[0].url}
                            alt={item.name}
                            className="w-full h-full object-cover rounded-lg"
                          />
                        ) : (
                          <Package className="w-10 h-10 text-muted-foreground" />
                        )}
                      </div>
                      <div className="flex-1 ml-4">
                        <h3 className="text-sm font-medium text-foreground">{item.name}</h3>
                        <p className="text-xs text-muted-foreground mb-2">{item.genericName || item.category}</p>
                        {!isPharmacy && (
                          <p className="text-xs text-muted-foreground mb-2">
                            Results in {item.turnaroundHours}h
                          </p>
                        )}
                        <div className="flex items-center space-x-2">
                          <span className="text-lg font-bold text-foreground">PKR {item.price}</span>
                          {hasDiscount && (
                            <>
                              <span className="text-sm text-muted-foreground line-through">PKR {item.mrp}</span>
                              <span className="text-xs bg-destructive/10 text-destructive px-2 py-0.5 rounded-full">
                                {discount}% OFF
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (!outOfStock) {
                            addToCart({
                              type: isPharmacy ? 'product' : 'lab_test',
                              vendorId: item.vendorId._id || item.vendorId,
                              productId: isPharmacy ? item._id : undefined,
                              labTestId: !isPharmacy ? item._id : undefined,
                              name: item.name,
                              quantity: 1,
                              unitPrice: item.price,
                              totalPrice: item.price,
                              prescriptionRequired: item.requiresPrescription || false,
                              homeCollection: false,
                            });
                          }
                        }}
                        className={`p-2 rounded-lg transition ml-4 ${
                          outOfStock
                            ? 'bg-secondary text-muted-foreground cursor-not-allowed'
                            : 'bg-primary text-white hover:bg-primary/90'
                        }`}
                      >
                        <ShoppingCart className="w-4 h-4" />
                      </button>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        )}

        <div className="max-w-7xl mx-auto mt-8 bg-card rounded-2xl border p-6">
          <ReviewsSection targetType="vendor" targetId={vendorId} />
        </div>
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-card border-t border-border shadow-lg">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex justify-around py-2">
            <button
              onClick={() => setLocation('/marketplace')}
              className="flex flex-col items-center space-y-1 p-2 text-muted-foreground hover:text-foreground"
            >
              <Store className="w-5 h-5" />
              <span className="text-xs">All Stores</span>
            </button>
            <button className="flex flex-col items-center space-y-1 p-2 text-primary">
              <Search className="w-5 h-5" />
              <span className="text-xs font-medium">Search</span>
            </button>
            <button
              onClick={() => setLocation('/cart')}
              className="flex flex-col items-center space-y-1 p-2 text-muted-foreground hover:text-foreground relative"
            >
              <ShoppingCart className="w-5 h-5" />
              <span className="text-xs">Cart</span>
              {cartCount > 0 && (
                <span className="absolute top-0 right-0 bg-destructive text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>
            <button
              onClick={() => setLocation(user ? '/patient/dashboard' : '/patient-login')}
              className="flex flex-col items-center space-y-1 p-2 text-muted-foreground hover:text-foreground"
            >
              <User className="w-5 h-5" />
              <span className="text-xs">Profile</span>
            </button>
          </div>
        </div>
      </nav>
    </div>
  );
}

// Product Detail Component
function ProductDetail({ product, vendor, onBack, onAddToCart }) {
  const { token } = useAuth();
  const [, setLocation] = useLocation();
  const [quantity, setQuantity] = useState(1);

  const discount = product.mrp && product.price
    ? Math.round(((product.mrp - product.price) / product.mrp) * 100)
    : 0;

  const handleAddToCart = () => {
    onAddToCart({
      type: 'product',
      vendorId: product.vendorId._id || product.vendorId,
      productId: product._id,
      name: product.name,
      quantity,
      unitPrice: product.price,
      totalPrice: product.price * quantity,
      prescriptionRequired: product.requiresPrescription || false,
    });
  };

  const handleGoToCart = () => {
    handleAddToCart();
    setLocation('/cart');
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <header className="bg-card shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <button
              onClick={onBack}
              className="p-2 hover:bg-secondary rounded-full"
            >
              <ArrowLeft className="w-5 h-5 text-muted-foreground" />
            </button>
            <h1 className="text-lg font-semibold text-foreground">Product Details</h1>
            <button className="p-2 hover:bg-secondary rounded-full">
              <Bell className="w-5 h-5 text-muted-foreground" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-4 space-y-4">
        {/* Product Image */}
        <div className="bg-card rounded-2xl p-6 shadow-sm">
          <div className="aspect-square bg-gradient-to-br from-secondary to-border rounded-xl flex items-center justify-center mb-4">
            {product.images?.[0]?.url ? (
              <img
                src={product.images[0].url}
                alt={product.name}
                className="w-full h-full object-cover rounded-xl"
              />
            ) : (
              <Package className="w-32 h-32 text-muted-foreground" />
            )}
          </div>
          {discount > 0 && (
            <div className="flex items-center space-x-2">
              <span className="bg-destructive text-white text-sm px-3 py-1 rounded-full font-semibold">
                {discount}% OFF
              </span>
              <span className="text-sm text-muted-foreground">Limited time offer</span>
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="bg-card rounded-2xl p-6 shadow-sm space-y-4">
          <div>
            <h1 className="text-xl font-bold text-foreground">{product.name}</h1>
            <p className="text-sm text-muted-foreground mt-1">{product.genericName || product.category}</p>
          </div>

          <div className="flex items-center space-x-3">
            <span className="text-3xl font-bold text-foreground">PKR {product.price}</span>
            {product.mrp && (
              <span className="text-lg text-muted-foreground line-through">PKR {product.mrp}</span>
            )}
          </div>

          {/* Quantity Selector */}
          <div>
            <h3 className="text-sm font-semibold text-foreground mb-3">Quantity</h3>
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center hover:bg-accent transition"
              >
                <span className="text-xl font-bold">-</span>
              </button>
              <span className="text-xl font-bold w-12 text-center">{quantity}</span>
              <button
                onClick={() => setQuantity(quantity + 1)}
                className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center hover:bg-accent transition"
              >
                <span className="text-xl font-bold">+</span>
              </button>
            </div>
          </div>

          {/* Product Details */}
          <div>
            <h3 className="text-sm font-semibold text-foreground mb-3">Product Details</h3>
            <div className="space-y-2 text-sm text-muted-foreground">
              <p>{product.description || 'No description available.'}</p>
              {product.manufacturer && (
                <p><strong>Manufacturer:</strong> {product.manufacturer}</p>
              )}
              {product.strength && (
                <p><strong>Strength:</strong> {product.strength}</p>
              )}
              {product.dosageForm && (
                <p><strong>Dosage Form:</strong> {product.dosageForm}</p>
              )}
              {product.storageConditions && (
                <p><strong>Storage:</strong> {product.storageConditions}</p>
              )}
            </div>
          </div>

          {/* Vendor Info */}
          <div className="flex items-center space-x-3 p-4 bg-background rounded-xl">
            <Store className="w-8 h-8 text-muted-foreground" />
            <div className="flex-1">
              <p className="text-sm font-medium text-foreground">{vendor.pharmacyName || vendor.labName}</p>
              <p className="text-xs text-muted-foreground">{vendor.address?.city}</p>
            </div>
            <div className="flex items-center space-x-1 text-yellow-500">
              <Star className="w-4 h-4 fill-current" />
              <span className="text-sm font-medium">{vendor.rating?.average ? Number(vendor.rating.average).toFixed(1) : 'New'}</span>
            </div>
          </div>

          {/* Features */}
          <div className="grid grid-cols-3 gap-3">
            <div className="flex flex-col items-center p-3 bg-primary/10 rounded-xl">
              <Truck className="w-5 h-5 text-primary mb-1" />
              <span className="text-xs text-muted-foreground">Free Delivery</span>
            </div>
            <div className="flex flex-col items-center p-3 bg-primary/10 rounded-xl">
              <ShieldCheck className="w-5 h-5 text-primary mb-1" />
              <span className="text-xs text-muted-foreground">Authentic</span>
            </div>
            <div className="flex flex-col items-center p-3 bg-primary/10 rounded-xl">
              <Clock className="w-5 h-5 text-primary mb-1" />
              <span className="text-xs text-muted-foreground">Fast Delivery</span>
            </div>
          </div>
        </div>
      </main>

      {/* Bottom Action Bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-card border-t border-border shadow-lg p-4">
        <div className="max-w-7xl mx-auto flex space-x-3">
          <button
            onClick={handleAddToCart}
            className="flex-1 py-3 bg-primary/10 text-primary rounded-xl font-semibold hover:bg-primary/20 transition"
          >
            Add to Cart
          </button>
          <button
            onClick={handleGoToCart}
            className="flex-1 py-3 bg-primary text-white rounded-xl font-semibold hover:bg-primary/90 transition"
          >
            GO TO CART
          </button>
        </div>
      </div>
    </div>
  );
}
