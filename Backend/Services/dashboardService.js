import mongoose from 'mongoose';
import Order from '../Models/Order.model.js';
import Product from '../Models/Product.model.js';
import Review from '../Models/Review.model.js';
import Vendor from '../Models/Vendor.model.js';

// aggregate() does not convert string IDs, so do it ourselves
const toId = (id) => new mongoose.Types.ObjectId(id);

// Money a vendor has actually earned: payment settled (online = paid via gateway,
// COD = marked paid on delivery/report) and the sub-order not cancelled.
// Summed as vendorEarnings (subtotal minus commission) - what the role keeps.
const earnedSubOrderMatch = (vendorId) => ({
  'subOrders.vendorId': vendorId,
  'subOrders.paymentStatus': 'paid',
  'subOrders.orderStatus': { $ne: 'cancelled' },
  'subOrders.bookingStatus': { $ne: 'cancelled' },
});

// Get vendor dashboard overview
export async function getVendorDashboard(vendorId, vendorType) {
  console.log('NEW DASHBOARD CODE'); // remove once confirmed
  const id = toId(vendorId);
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const startOfWeek = new Date(startOfToday);
  startOfWeek.setDate(startOfToday.getDate() - startOfToday.getDay());

  const matchQuery = {
    'subOrders.vendorId': id,
    'subOrders.vendorType': vendorType,
  };

  const [
    totalOrders,
    todayOrders,
    monthOrders,
    weekOrders,
    pendingActions,
    totalRevenue,
    monthRevenue,
    weekRevenue,
    revenueByMethod,
    totalReviews,
    averageRating,
    lowStockCount,
    outOfStockCount,
  ] = await Promise.all([
    Order.countDocuments(matchQuery),
    Order.countDocuments({
      ...matchQuery,
      createdAt: { $gte: startOfToday },
    }),
    Order.countDocuments({
      ...matchQuery,
      createdAt: { $gte: startOfMonth },
    }),
    Order.countDocuments({
      ...matchQuery,
      createdAt: { $gte: startOfWeek },
    }),
    Order.countDocuments({
      subOrders: {
        $elemMatch: {
          vendorId: id,
          ...(vendorType === 'pharmacy'
            ? { orderStatus: { $in: ['placed', 'verified'] } }
            : { bookingStatus: { $in: ['booked', 'sample_collected'] } }),
        },
      },
    }),
    Order.aggregate([
      { $match: matchQuery },
      { $unwind: '$subOrders' },
      { $match: earnedSubOrderMatch(id) },
      { $group: { _id: null, total: { $sum: '$subOrders.vendorEarnings' } } },
    ]),
    Order.aggregate([
      { $match: { ...matchQuery, createdAt: { $gte: startOfMonth } } },
      { $unwind: '$subOrders' },
      { $match: earnedSubOrderMatch(id) },
      { $group: { _id: null, total: { $sum: '$subOrders.vendorEarnings' } } },
    ]),
    Order.aggregate([
      { $match: { ...matchQuery, createdAt: { $gte: startOfWeek } } },
      { $unwind: '$subOrders' },
      { $match: earnedSubOrderMatch(id) },
      { $group: { _id: null, total: { $sum: '$subOrders.vendorEarnings' } } },
    ]),
    Order.aggregate([
      { $match: matchQuery },
      { $unwind: '$subOrders' },
      { $match: earnedSubOrderMatch(id) },
      { $group: { _id: '$subOrders.paymentMethod', total: { $sum: '$subOrders.vendorEarnings' } } },
    ]),
    Review.countDocuments({ vendorId: id }),
    Review.aggregate([
      { $match: { vendorId: id } },
      { $group: { _id: null, average: { $avg: '$rating' } } },
    ]),
    Product.countDocuments({
      vendorId: id,
      isActive: true,
      $expr: { $lte: ['$stock', '$lowStockThreshold'] },
    }),
    Product.countDocuments({
      vendorId: id,
      isActive: true,
      stock: 0,
    }),
  ]);

  return {
    orders: {
      total: totalOrders,
      today: todayOrders,
      thisMonth: monthOrders,
      thisWeek: weekOrders,
      pendingActions,
    },
    revenue: {
      total: totalRevenue[0]?.total || 0,
      thisMonth: monthRevenue[0]?.total || 0,
      thisWeek: weekRevenue[0]?.total || 0,
      cod: revenueByMethod.find((r) => r._id === 'cod')?.total || 0,
      online: revenueByMethod.find((r) => r._id === 'online')?.total || 0,
    },
    reviews: {
      total: totalReviews,
      averageRating: averageRating[0]?.average || 0,
    },
    inventory: {
      lowStock: lowStockCount,
      outOfStock: outOfStockCount,
    },
  };
}

// Get sales chart data
export async function getSalesChartData(vendorId, vendorType, period = '30d') {
  const days = period === '7d' ? 7 : period === '30d' ? 30 : 90;
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);
  const id = toId(vendorId);

  const matchQuery = {
    'subOrders.vendorId': id,
    'subOrders.vendorType': vendorType,
    createdAt: { $gte: startDate },
  };

  const data = await Order.aggregate([
    { $match: matchQuery },
    { $unwind: '$subOrders' },
    { $match: earnedSubOrderMatch(id) },
    {
      $group: {
        _id: {
          $dateToString: { format: '%Y-%m-%d', date: '$createdAt', timezone: 'Asia/Karachi' },
        },
        revenue: { $sum: '$subOrders.vendorEarnings' },
        orders: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  return data;
}

// Get recent orders
export async function getRecentOrders(vendorId, vendorType, limit = 10) {
  const orders = await Order.find({
    'subOrders.vendorId': vendorId,
    'subOrders.vendorType': vendorType,
  })
    .populate('userId', 'name email')
    .sort({ createdAt: -1 })
    .limit(limit);

  const filteredOrders = orders.map(order => ({
    ...order.toObject(),
    subOrders: order.subOrders.filter(so => so.vendorId.toString() === vendorId),
  }));

  return filteredOrders;
}

// Get recent reviews
export async function getRecentReviews(vendorId, limit = 10) {
  const reviews = await Review.find({ vendorId })
    .populate('userId', 'name')
    .sort({ createdAt: -1 })
    .limit(limit);

  return reviews;
}