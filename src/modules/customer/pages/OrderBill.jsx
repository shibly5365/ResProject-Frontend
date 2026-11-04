import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Printer, ReceiptText } from "lucide-react";
import axiosClient from "../../../api/axiosClient";

const money = (value, currency = "INR") => new Intl.NumberFormat("en-IN", { style: "currency", currency }).format(Number(value || 0));

export default function OrderBill() {
  const { orderId } = useParams();
  const [bill, setBill] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    axiosClient.get(`/payments/customer/orders/${encodeURIComponent(orderId)}/bill/`)
      .then(({ data }) => { if (active) setBill(data); })
      .catch((err) => { if (active) setError(err.response?.data?.error || "Could not load this bill."); });
    return () => { active = false; };
  }, [orderId]);

  if (error) return <main className="mx-auto max-w-xl p-6 text-center"><p className="text-rose-700">{error}</p><Link className="mt-4 inline-block text-violet-700" to="/customer/orders">Back to Orders</Link></main>;
  if (!bill) return <main className="p-8 text-center text-gray-500">Loading bill…</main>;
  const { order, restaurant, customer, payment } = bill;
  const currency = order.currency || "INR";
  return <main className="mx-auto min-h-screen max-w-3xl bg-gray-50 px-4 py-8 text-gray-900 print:bg-white print:p-0">
    <div className="mb-4 flex items-center justify-between print:hidden"><Link to="/customer/orders" className="inline-flex items-center gap-2 text-sm font-semibold text-violet-700"><ArrowLeft size={16} /> Back to Orders</Link><button onClick={() => window.print()} className="inline-flex items-center gap-2 rounded-lg bg-violet-700 px-4 py-2 text-sm font-semibold text-white"><Printer size={16} /> Print Bill</button></div>
    <article className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-10">
      <header className="flex items-start justify-between border-b border-dashed border-gray-300 pb-6">
        <div>
          <p className="mb-2 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-violet-700">
            <ReceiptText size={16} /> Paid receipt</p>
          <h1 className="text-2xl font-bold">{restaurant.name}</h1>
          <p className="mt-1 text-sm text-gray-600">{restaurant.address}</p>
          {restaurant.phone &&
            <p className="text-sm text-gray-600">
              {restaurant.phone}</p>}
        </div>
        <span className="rounded-lg bg-amber-100 px-3 py-2 text-center text-[10px] font-black leading-4 text-amber-900">
          DEMO PAYMENT<br />NO REAL MONEY CHARGED
        </span>
      </header>
      <section className="grid gap-4 border-b border-dashed border-gray-300 py-5 text-sm sm:grid-cols-2">
        <div>
          <p className="text-gray-500">Order</p>
          <p className="font-semibold">{order.id}</p>
          <p className="mt-2 text-gray-500">Customer</p>
          <p className="font-medium">{customer.name}</p>
        </div>
        <div className="sm:text-right">
          <p className="text-gray-500">Order date</p>
          <p>{new Date(order.created_at).toLocaleString("en-IN")}</p>
          {order.table_number &&
            <p className="mt-2">
              Table {order.table_number}</p>}
          <p className="mt-2 text-gray-500">Paid on</p>
          <p>{payment.paid_at ? new Date(payment.paid_at).toLocaleString("en-IN") : "—"}</p>
        </div>
      </section>
      <div className="overflow-x-auto py-5"><table className="w-full text-left text-sm"><thead className="text-xs uppercase text-gray-500"><tr><th className="pb-3">Item</th><th className="pb-3 text-center">Qty</th><th className="pb-3 text-right">Unit price</th><th className="pb-3 text-right">Total</th></tr></thead><tbody className="divide-y divide-gray-100">{order.items.map((item, index) => <tr key={`${item.name}-${index}`}><td className="py-3 font-medium">{item.name}</td><td className="py-3 text-center">{item.quantity}</td><td className="py-3 text-right">{money(item.unit_price, currency)}</td><td className="py-3 text-right">{money(item.total_price, currency)}</td></tr>)}</tbody></table></div>
      <section className="ml-auto max-w-xs space-y-2 border-t border-dashed border-gray-300 pt-4 text-sm"><div className="flex justify-between"><span>Subtotal</span><span>{money(order.subtotal, currency)}</span></div><div className="flex justify-between"><span>Tax</span><span>{money(order.tax, currency)}</span></div>{Number(order.discount) > 0 && <div className="flex justify-between"><span>Discount</span><span>-{money(order.discount, currency)}</span></div>}<div className="flex justify-between border-t pt-3 text-base font-bold"><span>Amount paid</span><span>{money(order.total, currency)}</span></div></section>
      <footer className="mt-6 border-t border-dashed border-gray-300 pt-5 text-sm"><div className="flex justify-between"><span>Payment</span><strong>PAID · {payment.method === "UPI" ? "UPI Demo" : payment.method === "CARD" ? "Card Demo" : payment.method}</strong></div><div className="mt-2 flex justify-between gap-4"><span>Demo reference</span><span className="break-all text-right font-mono text-xs">{payment.reference}</span></div><p className="mt-5 text-center text-xs text-gray-500">Thank you for dining with us.</p></footer>
    </article>
  </main>;
}
