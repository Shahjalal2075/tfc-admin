import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Printer, Search } from "lucide-react";
import { DataState, btnPrimary, card, inputCls, btnSecondary } from "../../components/ui";
import { useApi } from "../../hooks/useApi";
import { formatDate, money, statusLabel } from "../../lib/format";

const printCss = `
@media print {
  body * { visibility: hidden; }
  #invoice-sheet, #invoice-sheet * { visibility: visible; }
  #invoice-sheet { position: absolute; inset: 0; width: 100%; box-shadow: none !important; border: 0 !important; }
}`;

const Row = ({ label, value, strong }) => (
  <div className={`flex justify-between gap-4 ${strong ? "text-base font-extrabold border-t border-gray-300 pt-2" : ""}`}><span>{label}</span><span>{value}</span></div>
);

/** Orders placed with By Air / By Sea: advance online, the rest plus charges on delivery. */
const Totals = ({ order }) => {
  const c = order.charges;
  const advance = Number(order.advanceAmount) || 0;
  const paid = order.paymentStatus === "Paid" ? advance : 0;
  const extra = c ? c.shippingCharge + c.courierCharge : 0;
  const discount = Number(order.priceBreakdown?.discount) || 0;
  return (
    <div className="mt-5 ml-auto max-w-sm text-sm space-y-1">
      <Row label="Subtotal" value={money(order.priceBreakdown?.subtotal)} />
      {discount > 0 ? <Row label="Discount" value={`-${money(discount)}`} /> : null}
      <Row label="Product total" value={money(order.totalPrice)} />
      <Row label={c ? `Shipping (${c.weightKg} kg x ${money(c.ratePerKg)})` : "Shipping"} value={c ? money(c.shippingCharge) : "To be confirmed"} />
      <Row label="China courier charge" value={c ? money(c.courierCharge) : "To be confirmed"} />
      <Row strong label="Grand total" value={c ? money(Number(order.totalPrice) + extra) : `${money(order.totalPrice)} + charges`} />
      {advance > 0 ? <Row label={`Advance (${order.advancePercent}%)${paid ? " paid" : ", not paid yet"}`} value={paid ? `-${money(paid)}` : money(advance)} /> : null}
      <Row strong label="Cash on delivery" value={c ? money(Number(order.totalPrice) - paid + extra) : `${money(Number(order.totalPrice) - paid)} + charges`} />
      {!c ? <p className="text-xs text-slate-500">Approximate weight, not exact. Charges are confirmed after weighing.</p> : null}
    </div>
  );
};

const InvoiceGenerator = () => {
  const [params, setParams] = useSearchParams();
  const orderId = params.get("order") || "";
  const [input, setInput] = useState(orderId);
  const state = useApi(orderId ? `/admin/orders/${orderId}` : null);
  const order = state.data?.order;
  const customer = state.data?.customer;

  const search = (e) => {
    e.preventDefault();
    setParams(input.trim() ? { order: input.trim() } : {});
  };

  return (
    <div className="space-y-5">
      <style>{printCss}</style>
      <form onSubmit={search} className={`${card} p-5 flex flex-col sm:flex-row gap-3`}>
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-4 top-3.5 text-slate-500" />
          <input className={`${inputCls} !pl-10`} placeholder="Order ID" aria-label="Order ID" value={input} onChange={(e) => setInput(e.target.value)} />
        </div>
        <button className={btnPrimary} type="submit">Generate</button>
        {order ? <button type="button" className={btnSecondary} onClick={() => window.print()}><Printer className="w-4 h-4" /> Print / Save PDF</button> : null}
      </form>

      {orderId ? (
        <DataState state={state}>
          {order ? (
            <div id="invoice-sheet" className="rounded-2xl bg-white text-slate-900 p-6 sm:p-10 shadow-xl border border-slate-200">
              <div className="flex flex-wrap justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-extrabold">Take From China</h2>
                  <p className="text-sm text-slate-600">takefromchina.com</p>
                </div>
                <div className="text-right">
                  <p className="text-xl font-extrabold">INVOICE</p>
                  <p className="text-sm">#{order.orderId}</p>
                  <p className="text-sm text-slate-600">{order.orderTimeAndDate || formatDate(order.createdAt)}</p>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Billed to</p>
                  <p className="font-semibold">{customer?.name}</p>
                  <p>{customer?.email}</p>
                  <p>{customer?.phone}</p>
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Deliver to · {order.pickupType}</p>
                  <p className="font-semibold">{order.selectedAddressDetails?.fullName}</p>
                  <p>{order.selectedAddressDetails?.mobile}</p>
                  <p>{order.selectedAddressDetails?.fullAddress || order.address}</p>
                </div>
              </div>

              <table className="w-full mt-8 text-sm">
                <thead>
                  <tr className="text-left text-xs uppercase tracking-wider text-slate-500 border-b border-gray-300">
                    <th className="pb-2">Item</th><th className="pb-2 text-right">Price</th><th className="pb-2 text-right">Qty</th><th className="pb-2 text-right">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {(order.products || []).map((p) => (
                    <tr key={`${p.productId}-${p.skuId}`} className="border-b border-gray-200 align-top">
                      <td className="py-2 pr-3">{p.title}<span className="block text-xs text-slate-500">{[p.option, p.shipWay && (p.shipWay === "sea" ? "By Sea" : "By Air")].filter(Boolean).join(" · ")}</span></td>
                      <td className="py-2 text-right">{money(p.price)}</td>
                      <td className="py-2 text-right">{p.quantity}</td>
                      <td className="py-2 text-right">{money(p.totalPrice)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {order.shipping?.mode === "later" ? <Totals order={order} /> : (
              <div className="mt-5 ml-auto max-w-xs text-sm space-y-1">
                <div className="flex justify-between"><span>Subtotal</span><span>{money(order.priceBreakdown?.subtotal)}</span></div>
                <div className="flex justify-between"><span>Delivery charge</span><span>{money(order.priceBreakdown?.deliveryCharge)}</span></div>
                <div className="flex justify-between"><span>Discount</span><span>-{money(order.priceBreakdown?.discount)}</span></div>
                <div className="flex justify-between text-base font-extrabold border-t border-gray-300 pt-2"><span>Total</span><span>{money(order.toPay)}</span></div>
              </div>
              )}

              <p className="mt-6 text-sm">Payment status: <b>{order.paymentStatus}</b> · Order status: <b>{statusLabel(order.orderStatus)}</b></p>
              <p className="mt-8 text-xs text-slate-500">Thank you for shopping with Take From China.</p>
            </div>
          ) : null}
        </DataState>
      ) : (
        <div className={`${card} p-10 text-center font-semibold text-slate-500`}>Enter an order ID to generate its invoice.</div>
      )}
    </div>
  );
};

export default InvoiceGenerator;
