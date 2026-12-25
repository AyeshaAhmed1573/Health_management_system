import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { paymentsApi } from "@/lib/api";
import { CheckCircle2, XCircle, Loader2, Clock } from "lucide-react";

export default function PaymentReturn() {
  const [, navigate] = useLocation();
  const params = new URLSearchParams(window.location.search);
  const sessionId = params.get("session_id");
  const cancelled = params.get("cancelled");
  const [state, setState] = useState(cancelled ? "cancelled" : sessionId ? "verifying" : "unknown");

  useEffect(() => {
    if (!sessionId) return;
    paymentsApi
      .verifySession(sessionId)
      .then((d) => setState(d.paid || d.transaction?.status === "succeeded" ? "success" : "pending"))
      .catch(() => setState("error"));
  }, [sessionId]);

  const views = {
    verifying: { icon: Loader2, spin: true, title: "Confirming payment…", desc: "Please wait while we verify your payment with the gateway.", color: "text-primary" },
    success: { icon: CheckCircle2, title: "Payment successful", desc: "Your payment has been received. You can view it in your payment history.", color: "text-green-600" },
    pending: { icon: Clock, title: "Payment processing", desc: "The gateway hasn't confirmed this payment yet. It will update automatically once confirmed.", color: "text-amber-600" },
    cancelled: { icon: XCircle, title: "Payment cancelled", desc: "You cancelled the payment. No amount was charged.", color: "text-gray-500" },
    error: { icon: XCircle, title: "Verification failed", desc: "We couldn't confirm this payment. If you were charged, it will appear in your payment history shortly.", color: "text-red-600" },
    unknown: { icon: XCircle, title: "Invalid return link", desc: "This page is only reachable after a gateway checkout.", color: "text-gray-500" },
  };
  const v = views[state];
  const Icon = v.icon;

  return (
    <div className="min-h-[60vh] flex items-center justify-center p-8">
      <Card className="max-w-md w-full">
        <CardContent className="p-10 text-center space-y-4">
          <Icon className={`w-14 h-14 mx-auto ${v.color} ${v.spin ? "animate-spin" : ""}`} />
          <h1 className="text-2xl font-bold">{v.title}</h1>
          <p className="text-gray-600">{v.desc}</p>
          <div className="flex gap-3 justify-center pt-2">
            <Button onClick={() => navigate("/my-orders")}>My orders</Button>
            <Button variant="outline" onClick={() => navigate("/payments")}>Payment history</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
