import Pharmacy from '../Models/Pharmacy.model.js';
import Laboratory from '../Models/Laboratory.model.js';
import Vendor from '../Models/Vendor.model.js';
import Product from '../Models/Product.model.js';
import LabTest from '../Models/LabTest.model.js';
import { getUserId } from '../utils/access.js';
import {
  browseProducts,
  getProductDetails,
  browseLabTests,
  browseLabPackages,
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart,
  checkout,
  getUserOrders,
  getOrderById,
} from '../Services/patientMarketplaceService.js';
import { clientError } from '../utils/httpError.js';

// Product browsing
export async function browseProductsController(req, res) {
  try {
    const { category, search, minPrice, maxPrice, prescriptionRequired, page = 1, limit = 20 } = req.query;

    const result = await browseProducts(
      { category, search, minPrice, maxPrice, prescriptionRequired },
      parseInt(page),
      parseInt(limit)
    );

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    clientError(res, error, 400);
  }
}

export async function getProductDetailsController(req, res) {
  try {
    const { productId } = req.params;
    const product = await getProductDetails(productId);

    res.status(200).json({
      success: true,
      data: product,
    });
  } catch (error) {
    clientError(res, error, 404);
  }
}

// Lab test browsing
export async function browseLabTestsController(req, res) {
  try {
    const { category, search, minPrice, maxPrice, homeCollectionAvailable, page = 1, limit = 20 } = req.query;

    const result = await browseLabTests(
      { category, search, minPrice, maxPrice, homeCollectionAvailable },
      parseInt(page),
      parseInt(limit)
    );

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    clientError(res, error, 400);
  }
}

// Lab package browsing
export async function browseLabPackagesController(req, res) {
  try {
    const { search, page = 1, limit = 20 } = req.query;

    const result = await browseLabPackages(
      { search },
      parseInt(page),
      parseInt(limit)
    );

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    clientError(res, error, 400);
  }
}

// Cart management
export async function getCartController(req, res) {
  try {
    const cart = await getCart(getUserId(req));

    res.status(200).json({
      success: true,
      data: cart,
    });
  } catch (error) {
    clientError(res, error, 400);
  }
}

// Public: everything one pharmacy sells (its own storefront)
export async function getPharmacyProductsController(req, res) {
  try {
    const pharmacy = await Pharmacy.findOne({ _id: req.params.pharmacyId, verificationStatus: 'verified' }).select('vendorId pharmacyName');
    const vendor = pharmacy?.vendorId ? await Vendor.findOne({ _id: pharmacy.vendorId, status: 'approved' }).select('_id') : null;
    const products = vendor
      ? await Product.find({ vendorId: vendor._id, isActive: true }).populate('vendorId', 'businessName city').sort({ name: 1 })
      : [];
    res.status(200).json({ success: true, data: { products } });
  } catch (error) {
    clientError(res, error, 400);
  }
}

// Public: everything one laboratory offers
export async function getLaboratoryTestsController(req, res) {
  try {
    const lab = await Laboratory.findOne({ _id: req.params.labId, verificationStatus: 'verified' }).select('vendorId labName');
    const vendor = lab?.vendorId ? await Vendor.findOne({ _id: lab.vendorId, status: 'approved' }).select('_id') : null;
    const tests = vendor
      ? await LabTest.find({ vendorId: vendor._id, isActive: true }).populate('vendorId', 'businessName city').sort({ name: 1 })
      : [];
    res.status(200).json({ success: true, data: { tests } });
  } catch (error) {
    clientError(res, error, 400);
  }
}

export async function addToCartController(req, res) {
  try {
    const cart = await addToCart(getUserId(req), req.body);

    res.status(200).json({
      success: true,
      data: cart,
      message: 'Item added to cart',
    });
  } catch (error) {
    clientError(res, error, 400);
  }
}

export async function updateCartItemController(req, res) {
  try {
    const { itemId } = req.params;
    const cart = await updateCartItem(getUserId(req), itemId, req.body);

    res.status(200).json({
      success: true,
      data: cart,
      message: 'Cart item updated',
    });
  } catch (error) {
    clientError(res, error, 400);
  }
}

export async function removeFromCartController(req, res) {
  try {
    const { itemId } = req.params;
    const cart = await removeFromCart(getUserId(req), itemId);

    res.status(200).json({
      success: true,
      data: cart,
      message: 'Item removed from cart',
    });
  } catch (error) {
    clientError(res, error, 400);
  }
}

export async function clearCartController(req, res) {
  try {
    const cart = await clearCart(getUserId(req));

    res.status(200).json({
      success: true,
      data: cart,
      message: 'Cart cleared',
    });
  } catch (error) {
    clientError(res, error, 400);
  }
}

// Checkout
export async function checkoutController(req, res) {
  try {
    const { profileId, ...checkoutData } = req.body;
    const order = await checkout(getUserId(req), profileId, checkoutData);

    res.status(201).json({
      success: true,
      data: order,
      message: 'Order placed successfully',
    });
  } catch (error) {
    clientError(res, error, 400);
  }
}

// Order management
export async function getUserOrdersController(req, res) {
  try {
    const { status, search, page = 1, limit = 20 } = req.query;

    const result = await getUserOrders(
      getUserId(req),
      { status, search },
      parseInt(page),
      parseInt(limit)
    );

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    clientError(res, error, 400);
  }
}

export async function getOrderByIdController(req, res) {
  try {
    const { orderId } = req.params;
    const order = await getOrderById(orderId, getUserId(req));

    res.status(200).json({
      success: true,
      data: order,
    });
  } catch (error) {
    clientError(res, error, 404);
  }
}
