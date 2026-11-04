import { createElement, useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Clock,
  CheckCircle,
  X,
  ShoppingBag,
  Package,
  ChefHat,
  Truck,
  Shield,
  CreditCard,
  Calendar,
  MapPin,
  Receipt,
  Tag,
  Sparkles,
  AlertCircle,
  RefreshCw,
  Printer,
  Share2,
  Smartphone,
  ArrowRight,
  ShieldCheck,
  QrCode,
  Loader2,
  CircleCheck,
  XCircle,
  RotateCcw,
  Store,
} from "lucide-react";
import axiosClient from "../../../api/axiosClient";

/* =========================
   STATUS CONFIG
========================= */

const STATUS_CONFIG = {
  CREATED: {
    label: "Order Placed",
    gradient: "from-purple-500 to-indigo-500",
    icon: <Clock className="w-4 h-4" />,
    step: 1,
    description: "Order received",
    bgColor: "bg-gradient-to-r from-purple-500 to-indigo-500",
  },
  PAID: {
    label: "Payment Confirmed",
    gradient: "from-blue-500 to-cyan-400",
    icon: <CheckCircle className="w-4 h-4" />,
    step: 2,
    description: "Payment processed",
    bgColor: "bg-gradient-to-r from-blue-500 to-cyan-400",
  },
  ACCEPTED: {
    label: "Order Accepted",
    gradient: "from-amber-500 to-orange-400",
    icon: <ChefHat className="w-4 h-4" />,
    step: 3,
    description: "Chef preparing",
    bgColor: "bg-gradient-to-r from-amber-500 to-orange-400",
  },
  PREPARING: {
    label: "Cooking",
    gradient: "from-orange-500 to-red-400",
    icon: <ChefHat className="w-4 h-4" />,
    step: 4,
    description: "Food being prepared",
    bgColor: "bg-gradient-to-r from-orange-500 to-red-400",
  },
  READY: {
    label: "Ready for Pickup",
    gradient: "from-green-500 to-emerald-400",
    icon: <Package className="w-4 h-4" />,
    step: 5,
    description: "Ready to serve",
    bgColor: "bg-gradient-to-r from-green-500 to-emerald-400",
  },
  COMPLETED: {
    label: "Completed",
    gradient: "from-emerald-500 to-teal-400",
    icon: <CheckCircle className="w-4 h-4" />,
    step: 6,
    description: "Order delivered",
    bgColor: "bg-gradient-to-r from-emerald-500 to-teal-400",
  },
  CANCELLED: {
    label: "Cancelled",
    gradient: "from-gray-500 to-gray-400",
    icon: <X className="w-4 h-4" />,
    description: "Order cancelled",
    bgColor: "bg-gradient-to-r from-gray-500 to-gray-400",
  },
};

const PAYMENT_STATUS_CONFIG = {
  PENDING: {
    label: "Pending",
    color: "text-yellow-600 dark:text-yellow-400",
    bgColor: "bg-yellow-100 dark:bg-yellow-900/30",
    icon: <Clock className="w-3 h-3" />,
  },
  PAID: {
    label: "Paid",
    color: "text-green-600 dark:text-green-400",
    bgColor: "bg-green-100 dark:bg-green-900/30",
    icon: <CheckCircle className="w-3 h-3" />,
  },
  FAILED: {
    label: "Failed",
    color: "text-red-600 dark:text-red-400",
    bgColor: "bg-red-100 dark:bg-red-900/30",
    icon: <X className="w-3 h-3" />,
  },
  REFUNDED: {
    label: "Refunded",
    color: "text-blue-600 dark:text-blue-400",
    bgColor: "bg-blue-100 dark:bg-blue-900/30",
    icon: <CreditCard className="w-3 h-3" />,
  },
};

const paymentAmount = (value) => Number(value?.$numberDecimal ?? value ?? 0);
const formatPaymentAmount = (value) => new Intl.NumberFormat("en-IN", {
  style: "currency", currency: "INR", minimumFractionDigits: 2,
}).format(paymentAmount(value));

const PaymentMethodCard = ({ icon, title, description, accent, onClick }) => (
  <button onClick={onClick} className="group flex w-full items-center gap-4 rounded-2xl border border-stone-200 bg-white p-4 text-left shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-stone-400 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-emerald-600 sm:p-5">
    <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${accent}`}>{createElement(icon, { className: "h-6 w-6" })}</span>
    <span className="min-w-0 flex-1"><span className="block font-semibold text-stone-900">{title}</span><span className="mt-1 block text-xs leading-5 text-stone-500 sm:text-sm">{description}</span></span>
    <ArrowRight className="h-5 w-5 shrink-0 text-stone-400 transition group-hover:translate-x-1 group-hover:text-stone-800" />
  </button>
);

const DemoQrVisual = () => {
  const cells = Array.from({ length: 17 * 17 }, (_, i) => {
    const row = Math.floor(i / 17);
    const col = i % 17;
    const finder = [[0, 0], [0, 12], [12, 0]].some(([r, c]) => row >= r && row < r + 5 && col >= c && col < c + 5);
    if (finder) {
      const starts = [[0, 0], [0, 12], [12, 0]];
      const [r, c] = starts.find(([fr, fc]) => row >= fr && row < fr + 5 && col >= fc && col < fc + 5);
      const y = row - r; const x = col - c;
      return x === 0 || x === 4 || y === 0 || y === 4 || (x === 2 && y === 2);
    }
    return ((row * 7 + col * 11 + row * col) % 5) < 2;
  });
  return <div aria-label="Decorative, non-scannable demo QR visual" className="relative rounded-[1.7rem] border border-emerald-100 bg-white p-5 shadow-[0_20px_55px_-28px_rgba(6,78,59,0.45)]">
    <div className="mx-auto grid w-fit grid-cols-[repeat(17,minmax(0,1fr))] gap-[2px] rounded-xl bg-white p-2">
      {cells.map((filled, index) => <span key={index} className={`aspect-square w-[clamp(7px,2.2vw,11px)] rounded-[1px] ${filled ? "bg-stone-900" : "bg-transparent"}`} />)}
    </div>
    <div className="pointer-events-none absolute inset-3 rounded-[1.2rem] border-2 border-emerald-500/60" />
    <div className="pointer-events-none absolute inset-x-4 top-1/2 h-0.5 animate-pulse bg-gradient-to-r from-transparent via-emerald-500/80 to-transparent" />
    <span className="mt-4 block text-center text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-800">Decorative demo visual · cannot be scanned</span>
  </div>;
};

export default function OrderDetails() {
  const { orderId } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [order, setOrder] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [paymentError, setPaymentError] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("UPI");
  const [paymentScreen, setPaymentScreen] = useState("selection");
  const [paymentResult, setPaymentResult] = useState(null);

  useEffect(() => {
    fetchOrder();
  }, [orderId]);

  const fetchOrder = async (quiet = false) => {
    if (!quiet) setLoading(true);
    try {
      const response = await axiosClient.get(`/order/customer/${orderId}/`);
      setOrder(response.data.order || response.data);
    } catch (error) {
      console.error("Error fetching order:", error);
    } finally {
      if (!quiet) setLoading(false);
    }
  };

  const startDemoPayment = async (outcome) => {
    setPaymentLoading(true);
    setPaymentResult(null);
    setPaymentError("");
    try {
      await new Promise((resolve) => setTimeout(resolve, 700));
      const { data } = await axiosClient.post(`/payments/customer/orders/${orderId}/demo/`, { method: paymentMethod, outcome }, { headers: { "X-Idempotency-Key": crypto.randomUUID() } });
      setPaymentResult({ outcome: data.outcome || outcome, reference: data.reference || null, method: data.method || paymentMethod });
      await fetchOrder(true);
      window.dispatchEvent(new Event("dineflow-orders-refresh"));
    } catch (error) {
      setPaymentResult({ outcome: "ERROR" });
      setPaymentError(error.response?.data?.error || "Could not record demo payment. Please retry.");
    } finally {
      setPaymentLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchOrder();
    setTimeout(() => setRefreshing(false), 1000);
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-IN", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  const getTableNumber = () => {
    try {
      const sessionDetails = JSON.parse(
        localStorage.getItem("session_details") || "{}",
      );
      return sessionDetails.table_number || "01";
    } catch {
      return "01";
    }
  };
  const getRestaurantName = () => {
    try {
      return JSON.parse(localStorage.getItem("session_details") || "{}").restaurant_name || "Your restaurant";
    } catch {
      return "Your restaurant";
    }
  };
  const isDemoPayment = paymentResult?.outcome === "SUCCESS" || order?.payment_provider === "demo";

  

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
        <div className="sticky top-0 z-50 bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800 px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gray-200 dark:bg-gray-700 rounded-lg animate-pulse" />
            <div className="space-y-2">
              <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-32" />
              <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-24" />
            </div>
          </div>
        </div>
        <div className="px-3 py-3">
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-100 dark:border-gray-700 animate-pulse"
              >
                <div className="space-y-3">
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4" />
                  <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
                  <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-1/4" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center px-4">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
            Order Not Found
          </h3>
          <p className="text-gray-500 dark:text-gray-400 mb-6">
            The order you're looking for doesn't exist.
          </p>
          <button
            onClick={() => navigate(-1)}
            className="px-5 py-2.5 bg-gradient-to-r from-purple-600 to-pink-500 text-white rounded-full text-sm font-semibold"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
   <div className="min-h-screen bg-gradient-to-b from-gray-00 to-gray-200 dark:from-gray-900 dark:to-gray-900 pb-2">
      {/* Header */}
      <div className="sticky top-0 z-50 bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800 px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate(-1)}
              className="p-2 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700"
            >
              <ArrowLeft className="w-4 h-4 text-gray-700 dark:text-gray-300" />
            </button>
            <div>
              <h1 className="text-lg font-bold text-gray-900 dark:text-white">
                Order Details
              </h1>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                #{order.id}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className="p-2 rounded-lg border border-gray-200 dark:border-gray-700"
            >
              <RefreshCw
                className={`w-4 h-4 text-gray-500 ${refreshing ? "animate-spin" : ""}`}
              />
            </button>
            <button className="p-2 rounded-lg border border-gray-200 dark:border-gray-700">
              <Share2 className="w-4 h-4 text-gray-500" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="px-3 py-3">
        {/* Order Status Banner */}
        <div className="mb-4">
          <div
            className={`rounded-xl p-4 text-white ${STATUS_CONFIG[order.status]?.bgColor}`}
          >
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                {STATUS_CONFIG[order.status]?.icon}
              </div>
              <div className="flex-1">
                <h2 className="text-lg font-bold">
                  {STATUS_CONFIG[order.status]?.label}
                </h2>
                <p className="text-sm text-white/90">
                  {order.status === "CANCELLED"
                    ? "This order has been cancelled"
                    : STATUS_CONFIG[order.status]?.description}
                </p>
              </div>
            </div>

            <div className="mt-4 overflow-hidden rounded-[1.75rem] bg-[#f7f6f2] text-stone-900 shadow-[0_18px_48px_-30px_rgba(15,23,42,0.55)]">
              <div className="flex items-center justify-between border-b border-stone-200/80 px-5 py-4 sm:px-7">
                <div className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-stone-900 text-white"><ShieldCheck className="h-5 w-5" /></span><div><p className="text-[10px] font-bold uppercase tracking-[0.2em] text-stone-500">Secure checkout</p><h3 className="mt-0.5 text-sm font-bold">Payment</h3></div></div>
                <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ${order.payment_status === "PAID" ? "bg-emerald-100 text-emerald-800" : order.payment_status === "FAILED" ? "bg-rose-100 text-rose-800" : "bg-amber-100 text-amber-800"}`}>{PAYMENT_STATUS_CONFIG[order.payment_status]?.icon}{PAYMENT_STATUS_CONFIG[order.payment_status]?.label || order.payment_status}</span>
              </div>

              {(paymentResult?.outcome === "SUCCESS" || order.payment_status === "PAID") ? (
                <div className="px-5 py-8 text-center sm:px-10 sm:py-10">
                  <div className="mx-auto flex h-20 w-20 animate-[pulse_1.8s_ease-in-out_1] items-center justify-center rounded-full bg-emerald-100 text-emerald-700 ring-8 ring-emerald-50"><CircleCheck className="h-11 w-11" /></div>
                  <p className="mt-6 text-[10px] font-bold uppercase tracking-[0.24em] text-emerald-800">{isDemoPayment ? "DEMO PAYMENT · NO REAL MONEY CHARGED" : "PAYMENT CONFIRMED"}</p>
                  <h3 className="mt-2 text-3xl font-semibold tracking-tight text-stone-950">Payment successful</h3>
                  <p className="mt-2 text-sm text-stone-500">Your payment to {getRestaurantName()} has been confirmed.</p>
                  <p className="mt-5 text-4xl font-semibold tracking-tight text-stone-950">{formatPaymentAmount(order.total)}</p>
                  <div className="mx-auto mt-6 grid max-w-md gap-3 rounded-2xl border border-stone-200 bg-white p-4 text-left text-sm sm:grid-cols-2"><div><span className="block text-xs text-stone-500">Order reference</span><strong className="mt-1 block">{order.id}</strong></div><div><span className="block text-xs text-stone-500">Payment method</span><strong className="mt-1 block">{(paymentResult?.method || order.payment_method) === "UPI" ? "UPI Demo" : (paymentResult?.method || order.payment_method) === "CARD" ? "Card Demo" : (paymentResult?.method || order.payment_method || "Payment")}</strong></div><div className="sm:col-span-2"><span className="block text-xs text-stone-500">{isDemoPayment ? "Demo reference" : "Payment reference"}</span><strong className="mt-1 block break-all font-mono text-xs">{paymentResult?.reference || order.payment_reference || "Confirmed"}</strong></div></div>
                  <button onClick={() => navigate(`/customer/orders/${orderId}/bill`)} className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-stone-950 px-5 py-3.5 text-sm font-semibold text-white shadow-lg transition hover:bg-stone-800 sm:w-auto">View your bill <ArrowRight className="h-4 w-4" /></button>
                </div>
              ) : order.payment_status !== "PAID" && order.status !== "CANCELLED" ? (
                <div className="p-5 sm:p-7">
                  <div className="flex flex-wrap items-end justify-between gap-4 rounded-2xl bg-[#e9eee8] p-5 sm:p-6"><div><p className="text-[10px] font-bold uppercase tracking-[0.2em] text-stone-500">Complete your payment</p><h3 className="mt-2 text-xl font-semibold tracking-tight text-stone-950">Choose how to pay</h3><p className="mt-1 text-sm text-stone-600">A seamless finish to your dining experience.</p></div><div className="text-left sm:text-right"><p className="text-xs font-medium text-stone-500">Order {order.id}</p><p className="mt-1 text-3xl font-semibold tracking-tight text-stone-950">{formatPaymentAmount(order.total)}</p></div></div>

                  {paymentLoading ? (
                    <div role="status" className="my-8 flex flex-col items-center rounded-2xl border border-stone-200 bg-white px-5 py-10 text-center shadow-sm"><Loader2 className="h-9 w-9 animate-spin text-emerald-700" /><p className="mt-4 font-semibold text-stone-900">Processing demo payment...</p><p className="mt-1 text-sm text-stone-500">Confirming {formatPaymentAmount(order.total)} securely with DineFlow.</p></div>
                  ) : paymentResult && ["FAILED", "CANCELLED", "ERROR"].includes(paymentResult.outcome) ? (
                    <div className="my-6 rounded-2xl border border-rose-200 bg-white p-6 text-center shadow-sm sm:p-8"><span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-rose-50 text-rose-600"><XCircle className="h-8 w-8" /></span><p className="mt-4 text-[10px] font-bold uppercase tracking-[0.2em] text-rose-700">{paymentResult.outcome === "CANCELLED" ? "Payment cancelled" : "Payment not completed"}</p><h3 className="mt-2 text-xl font-semibold text-stone-950">{paymentResult.outcome === "CANCELLED" ? "Your order is still unpaid" : "That payment didn't go through"}</h3><p className="mt-2 text-sm text-stone-500">{paymentError || (paymentResult.outcome === "CANCELLED" ? "You can return to checkout whenever you're ready." : "No money was charged. Please try again." )}</p><div className="mt-5 flex flex-col justify-center gap-2 sm:flex-row"><button onClick={() => { setPaymentResult(null); setPaymentError(""); setPaymentScreen(paymentMethod); }} className="inline-flex items-center justify-center gap-2 rounded-xl bg-stone-950 px-5 py-3 text-sm font-semibold text-white"><RotateCcw className="h-4 w-4" /> Try again</button><button onClick={() => { setPaymentResult(null); setPaymentError(""); setPaymentScreen("selection"); }} className="rounded-xl border border-stone-300 px-5 py-3 text-sm font-semibold text-stone-700">Back to methods</button></div></div>
                  ) : paymentScreen === "selection" ? (
                    <div className="mt-5"><div className="grid gap-3 md:grid-cols-2"><PaymentMethodCard icon={Smartphone} title="UPI Payment" description="A familiar UPI-style payment experience, presented by DineFlow Demo." accent="bg-emerald-100 text-emerald-800" onClick={() => { setPaymentMethod("UPI"); setPaymentScreen("UPI"); }} /><PaymentMethodCard icon={CreditCard} title="Credit / Debit Card" description="Continue with a polished card-style demo checkout." accent="bg-stone-200 text-stone-800" onClick={() => { setPaymentMethod("CARD"); setPaymentScreen("CARD"); }} /></div><p className="mt-4 flex items-center justify-center gap-2 text-center text-[10px] font-semibold uppercase tracking-[0.13em] text-stone-500"><ShieldCheck className="h-4 w-4 text-emerald-700" /> Demo only · no real money will be charged</p></div>
                  ) : paymentScreen === "UPI" ? (
                    <div className="mt-5 overflow-hidden rounded-3xl border border-emerald-100 bg-white shadow-sm"><div className="bg-gradient-to-r from-emerald-950 via-emerald-900 to-green-800 px-5 py-5 text-white sm:px-7"><button onClick={() => setPaymentScreen("selection")} className="mb-5 inline-flex items-center gap-2 text-xs font-semibold text-emerald-100 transition hover:text-white"><ArrowLeft className="h-4 w-4" /> Back to payment methods</button><div className="flex items-center gap-3"><span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10"><Smartphone className="h-6 w-6" /></span><div><p className="text-[10px] font-bold uppercase tracking-[0.22em] text-emerald-200">DineFlow Demo UPI</p><h3 className="mt-1 text-lg font-semibold">A familiar UPI experience</h3></div></div></div><div className="grid gap-6 p-5 sm:p-7 md:grid-cols-[1fr_0.9fr] md:items-center"><div><p className="text-xs font-semibold uppercase tracking-[0.15em] text-stone-500">Paying to</p><div className="mt-2 flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-stone-100 text-stone-700"><Store className="h-5 w-5" /></span><div><p className="font-semibold text-stone-900">{getRestaurantName()}</p><p className="text-xs text-stone-500">Order {order.id}</p></div></div><p className="mt-7 text-xs font-semibold uppercase tracking-[0.15em] text-stone-500">Amount payable</p><p className="mt-1 text-4xl font-semibold tracking-tight text-stone-950">{formatPaymentAmount(order.total)}</p><p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800"><QrCode className="h-4 w-4" /> UPI Payment · Demo</p><p className="mt-5 text-xs leading-5 text-stone-500">This screen is a visual simulation. No UPI app opens and this decorative code cannot be scanned.</p></div><DemoQrVisual /></div><div className="border-t border-stone-100 bg-stone-50/80 p-5 sm:px-7"><button onClick={() => startDemoPayment("SUCCESS")} disabled={paymentLoading} className="w-full rounded-xl bg-emerald-800 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-emerald-900/15 transition hover:bg-emerald-900 disabled:cursor-wait disabled:opacity-60">Simulate successful payment · {formatPaymentAmount(order.total)}</button><div className="mt-3 grid gap-2 sm:grid-cols-2"><button onClick={() => startDemoPayment("FAILED")} disabled={paymentLoading} className="rounded-xl border border-rose-200 bg-white px-4 py-3 text-sm font-semibold text-rose-700 transition hover:bg-rose-50 disabled:opacity-50">Simulate failed payment</button><button onClick={() => startDemoPayment("CANCELLED")} disabled={paymentLoading} className="rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm font-semibold text-stone-700 transition hover:bg-stone-100 disabled:opacity-50">Cancel demo payment</button></div></div></div>
                  ) : (
                    <div className="mt-5 rounded-3xl border border-stone-200 bg-white p-5 shadow-sm sm:p-7"><button onClick={() => setPaymentScreen("selection")} className="inline-flex items-center gap-2 text-xs font-semibold text-stone-500 hover:text-stone-900"><ArrowLeft className="h-4 w-4" /> Back to payment methods</button><div className="mt-5 flex flex-wrap items-center justify-between gap-3"><div><p className="text-[10px] font-bold uppercase tracking-[0.2em] text-stone-500">DineFlow Demo</p><h3 className="mt-1 text-xl font-semibold text-stone-950">Credit / Debit Card</h3></div><CreditCard className="h-6 w-6 text-stone-500" /></div><div className="mt-5 overflow-hidden rounded-2xl bg-gradient-to-br from-stone-950 via-stone-800 to-emerald-950 p-5 text-white shadow-xl sm:p-6"><div className="flex items-start justify-between"><span className="text-xs font-semibold uppercase tracking-[0.18em] text-white/65">DineFlow Demo Card</span><CreditCard className="h-6 w-6 text-white/80" /></div><p className="mt-8 font-mono text-xl tracking-[0.17em] sm:text-2xl">•••• &nbsp;•••• &nbsp;•••• &nbsp;4242</p><div className="mt-5 flex justify-between text-xs"><span>DEMO CUSTOMER</span><span>12/30</span></div></div><p className="mt-5 text-xs font-semibold uppercase tracking-[0.13em] text-emerald-800">Fictional card preview · details are not submitted or saved</p><div className="mt-4 grid gap-3 sm:grid-cols-2"><label className="text-xs font-semibold text-stone-600">Cardholder name<input readOnly value="DineFlow Guest" className="mt-1.5 w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-3 text-sm text-stone-800 outline-none" /></label><label className="text-xs font-semibold text-stone-600">Demo card number<input readOnly value="•••• •••• •••• 4242" className="mt-1.5 w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-3 font-mono text-sm text-stone-800 outline-none" /></label><label className="text-xs font-semibold text-stone-600">Expiry<input readOnly value="12/30" className="mt-1.5 w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-3 text-sm text-stone-800 outline-none" /></label><label className="text-xs font-semibold text-stone-600">CVV<input readOnly value="Not required" className="mt-1.5 w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-3 text-sm text-stone-800 outline-none" /></label></div><div className="mt-5 flex flex-col items-center justify-between gap-3 rounded-xl bg-amber-50 px-4 py-3 text-xs text-amber-900 sm:flex-row"><span>Demo payment only. No real money will be charged.</span><strong className="text-base">{formatPaymentAmount(order.total)}</strong></div><button onClick={() => startDemoPayment("SUCCESS")} disabled={paymentLoading} className="mt-4 w-full rounded-xl bg-stone-950 px-5 py-3.5 text-sm font-bold text-white shadow-lg transition hover:bg-stone-800 disabled:opacity-50">Simulate successful card payment</button><div className="mt-3 grid gap-2 sm:grid-cols-2"><button onClick={() => startDemoPayment("FAILED")} disabled={paymentLoading} className="rounded-xl border border-rose-200 px-4 py-3 text-sm font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-50">Simulate failed payment</button><button onClick={() => startDemoPayment("CANCELLED")} disabled={paymentLoading} className="rounded-xl border border-stone-200 px-4 py-3 text-sm font-semibold text-stone-700 hover:bg-stone-50 disabled:opacity-50">Cancel demo payment</button></div></div>
                  )}
                  {paymentError && !paymentResult && <p role="alert" className="mt-3 rounded-xl bg-rose-50 p-3 text-center text-sm text-rose-700">{paymentError}</p>}
                </div>
              ) : <div className="p-5 text-sm text-stone-600">This order cannot be paid because it has been cancelled.</div>}
            </div>
          </div>
        </div>

        {/* Order Information */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-100 dark:border-gray-700 mb-4">
          <h3 className="text-base font-bold text-gray-900 dark:text-white mb-3">
            Order Information
          </h3>

          <div className="space-y-3">
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                <Calendar className="w-4 h-4" />
                <span>Order Date</span>
              </div>
              <div className="text-right">
                <div className="font-medium text-gray-900 dark:text-white">
                  {formatDate(order.created_at)}
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  {formatTime(order.created_at)}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                <MapPin className="w-4 h-4" />
                <span>Table Number</span>
              </div>
              <span className="font-medium text-gray-900 dark:text-white">
                Table {getTableNumber()}
              </span>
            </div>

            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                <ShoppingBag className="w-4 h-4" />
                <span>Order ID</span>
              </div>
              <span className="font-medium text-gray-900 dark:text-white">
                #{order.id}
              </span>
            </div>
          </div>
        </div>

        {/* Order Items */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-100 dark:border-gray-700 mb-4">
          <h3 className="text-base font-bold text-gray-900 dark:text-white mb-3">
            Order Items ({order.items.length})
          </h3>

          <div className="space-y-3">
            {order.items.map((item) => (
              <div
                key={item.dish_id}
                className="flex items-center justify-between py-3 border-b border-gray-100 dark:border-gray-700 last:border-0"
              >
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-lg bg-gray-100 dark:bg-gray-700 overflow-hidden flex-shrink-0">
                    <img
                      src={item.image_url}
                      alt={item.name}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src =
                          "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='48' height='48' viewBox='0 0 24 24' fill='none' stroke='%236b7280' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z'%3E%3C/path%3E%3Cline x1='3' y1='6' x2='21' y2='6'%3E%3C/line%3E%3Cpath d='M16 10a4 4 0 0 1-8 0'%3E%3C/path%3E%3C/svg%3E";
                      }}
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h4 className="font-medium text-gray-900 dark:text-white text-sm line-clamp-1">
                      {item.name}
                    </h4>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        Qty: {item.quantity}
                      </span>
                      <span className="text-xs text-gray-300 dark:text-gray-600">
                        â€¢
                      </span>
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        â‚¹{item.unit_price} each
                      </span>
                    </div>
                  </div>
                </div>
                <span className="font-bold text-gray-900 dark:text-white text-sm whitespace-nowrap">
                  â‚¹{item.total_price}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Order Summary */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-100 dark:border-gray-700 mb-4">
          <h3 className="text-base font-bold text-gray-900 dark:text-white mb-3">
            Order Summary
          </h3>

          <div className="space-y-2.5">
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-600 dark:text-gray-400">Subtotal</span>
              <span className="text-gray-900 dark:text-white font-medium">
                â‚¹{order.subtotal}
              </span>
            </div>

            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-600 dark:text-gray-400">Tax (5%)</span>
              <span className="text-gray-900 dark:text-white font-medium">
                â‚¹{order.tax}
              </span>
            </div>

            {parseFloat(order.discount) > 0 && (
              <div className="flex justify-between items-center text-sm">
                <div className="flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5 text-green-500" />
                  <span className="text-green-600 dark:text-green-400">
                    Discount
                  </span>
                </div>
                <span className="text-green-600 dark:text-green-400 font-medium">
                  -â‚¹{order.discount}
                </span>
              </div>
            )}

            <div className="pt-3 border-t border-gray-200 dark:border-gray-700">
              <div className="flex justify-between items-center">
                <div>
                  <div className="text-base font-bold text-gray-900 dark:text-white">
                    Total
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    Inclusive of all taxes
                  </div>
                </div>
                <div className="text-xl font-bold text-gray-900 dark:text-white">
                  â‚¹{order.total}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Actions Section */}
        <div className="space-y-3">
          {order.status === "CANCELLED" ? (
            <div className="bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-900 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gray-200 dark:bg-gray-700 rounded-lg flex items-center justify-center">
                  <X className="w-5 h-5 text-gray-500" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-gray-900 dark:text-white">
                    Order Cancelled
                  </h4>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    This order has been cancelled and is no longer active.
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <>
              {/* Need Help Section */}
              <div className="bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-blue-900/10 dark:to-cyan-900/10 rounded-xl p-4 border border-blue-100 dark:border-blue-800/30">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center">
                    <Shield className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-gray-900 dark:text-white">
                      Need Help?
                    </h4>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Contact our support team for assistance
                    </p>
                  </div>
                </div>
              </div>

              {/* Reorder Button */}
              <button className="w-full py-3 bg-gradient-to-r from-purple-600 to-pink-500 text-white rounded-xl text-sm font-semibold shadow-lg hover:shadow-xl transition-shadow">
                <div className="flex items-center justify-center gap-2">
                  <RefreshCw className="w-4 h-4" />
                  Reorder This Order
                </div>
              </button>
            </>
          )}

          {/* Back to Orders */}
          <button
            onClick={() => navigate("/customer/orders")}
            className="w-full py-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white rounded-xl text-sm font-semibold"
          >
            Back to Orders
          </button>
        </div>
      </div>
    </div>
  );
}

