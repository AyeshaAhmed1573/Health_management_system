import { useQuery } from '@tanstack/react-query';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/lib/authContext';
import PayButton from '@/components/payments/PayButton';

export default function MyOrders() {
  const { token } = useAuth();

  const { data: ordersData, isLoading, refetch } = useQuery({
    queryKey: ['my-orders'],
    queryFn: async () => {
      const response = await fetch('http://localhost:3000/api/marketplace/orders', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (!response.ok) throw new Error('Failed to fetch orders');
      return response.json();
    },
    enabled: !!token,
  });

  if (isLoading) {
    return <div className="p-8">Loading orders...</div>;
  }

  const orders = ordersData?.data?.orders || [];

  return (
    <div className="p-8 space-y-6">
      <h1 className="text-3xl font-bold">My Orders</h1>

      {orders.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <p className="text-muted-foreground">No orders yet</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <Card key={order._id}>
              <CardContent className="p-6">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-xl font-bold">Order #{order.orderNumber}</h3>
                  <div className="flex items-center gap-3">
                    <Badge variant={order.status === 'completed' ? 'default' : 'secondary'}>
                      {order.status}
                    </Badge>
                    {order.paymentStatus !== 'paid' && order.status !== 'cancelled' && (
                      <PayButton
                        kind="marketplace_order"
                        refId={order._id}
                        amount={order.totalAmount}
                        paid={false}
                        label="Pay order"
                        onPaid={refetch}
                      />
                    )}
                  </div>
                </div>
                <p className="text-sm text-muted-foreground mb-4">
                  Placed on {new Date(order.createdAt).toLocaleDateString()}
                </p>
                <div className="space-y-4">
                  <div className="text-lg font-bold">Sub-orders</div>
                  {order.subOrders.map((subOrder) => (
                    <div key={subOrder._id} className="border p-4 rounded space-y-2">
                      <div className="flex justify-between items-center">
                        <div>
                          <div className="font-semibold">{subOrder.vendorName}</div>
                          <div className="text-sm text-muted-foreground">{subOrder.vendorType}</div>
                        </div>
                        <Badge variant="outline">
                          {subOrder.orderStatus || subOrder.bookingStatus}
                        </Badge>
                      </div>
                      <div className="space-y-1">
                        {subOrder.items.map((item) => (
                          <div key={item._id} className="flex justify-between text-sm">
                            <span>{item.name} x {item.quantity}</span>
                            <span>PKR {item.totalPrice}</span>
                          </div>
                        ))}
                      </div>
                      {(subOrder.customerName || subOrder.customerPhone || subOrder.deliveryAddress?.street) && (
                        <div className="text-sm text-muted-foreground space-y-0.5 pt-1">
                          {(subOrder.customerName || subOrder.customerPhone) && (
                            <p>
                              Deliver to: {subOrder.customerName}
                              {subOrder.customerPhone ? ` · ${subOrder.customerPhone}` : ""}
                            </p>
                          )}
                          {subOrder.deliveryAddress?.street && (
                            <p>
                              {[subOrder.deliveryAddress.street, subOrder.deliveryAddress.city, subOrder.deliveryAddress.province, subOrder.deliveryAddress.postalCode]
                                .filter(Boolean).join(", ")}
                            </p>
                          )}
                        </div>
                      )}
                      <div className="flex justify-between font-semibold pt-2 border-t">
                        <span>Subtotal</span>
                        <span>PKR {subOrder.totalAmount}</span>
                      </div>
                    </div>
                  ))}
                  <div className="flex justify-between text-xl font-bold pt-4 border-t">
                    <span>Total</span>
                    <span>PKR {order.totalAmount}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
