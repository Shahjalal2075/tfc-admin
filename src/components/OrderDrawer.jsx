import ChargesPanel from "./ChargesPanel";
import { useState } from "react";
import { Link } from "react-router-dom";
import { Check, FileText, MapPin, Phone, User, X } from "lucide-react";
import { api, errorMessage } from "../api/client";
import { useApi } from "../hooks/useApi";
import { firstImage, formatDate, money, ORDER_STATUSES, paymentLabel, statusLabel } from "../lib/format";
import { confirmAction, notifyError, notifySuccess, promptReason } from "../lib/notify";
import {
  btnDanger, btnPrimary, btnSecondary, btnSuccess, DataState, Drawer, Field, inputCls,
  PaymentPill, Section, StatusPill, TypeBadge,
} from "./ui";

const isImageUrl = (value) => typeof value === "string" && /^https?:\/\/\S+\.(png|jpe?g|webp|gif)(\?\S*)?$/i.test(value);
const METHOD_NAMES = { bkash: "bKash", nagad: "Nagad", bank_deposit: "Bank deposit", wallet: "Wallet" };
const prettyKey = (key) => key.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase());

export const PaymentDetails = ({ payment }) => (
  <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <p className="font-semibold text-slate-900">{METHOD_NAMES[payment.paymentMethod] || payment.paymentMethod || "Payment"}</p>
      <span className="text-xs text-slate-500">Submitted {formatDate(payment.timestamp || payment.createdAt)}</span>
    </div>
    <p className="mt-1 text-slate-600">Amount: <b className="text-slate-900">{money(payment.totalPayable)}</b></p>
    <dl className="mt-3 grid grid-cols-1 gap-x-6 gap-y-2 sm:grid-cols-2">
      {Object.entries(payment.details || {}).map(([key, value]) => (
        <div key={key} className="min-w-0">
          <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">{prettyKey(key)}</dt>
          <dd className="break-words text-slate-800">
            {isImageUrl(value) ? (
              <a href={value} target="_blank" rel="noreferrer">
                <img src={value} alt={prettyKey(key)} className="mt-1 max-h-40 rounded-lg border border-slate-200" />
              </a>
            ) : (
              String(value || "—")
            )}
          </dd>
        </div>
      ))}
    </dl>
  </div>
);

const InfoRow = ({ icon, children }) => {
  const Icon = icon;
  return (
    <p className="flex items-start gap-2 text-sm text-slate-700">
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
      <span className="min-w-0 break-words">{children}</span>
    </p>
  );
};

export default function OrderDrawer({ orderId, onClose, onChanged }) {
  const state = useApi(orderId ? `/admin/orders/${orderId}` : null);
  const [stage, setStage] = useState("");
  const [note, setNote] = useState("");
  const [paymentNote, setPaymentNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [weights, setWeights] = useState({}); // "productId:skuId" -> kg per piece typed by the admin
  const [china, setChina] = useState({ status: "idle" });

  const order = state.data?.order;
  const customer = state.data?.customer;
  const direct = order?.orderType === "direct";
  const chosenStage = stage || order?.orderStatus || "Pending";

  const run = async (request, success) => {
    setBusy(true);
    try {
      await request();
      notifySuccess(success);
      setNote("");
      setPaymentNote("");
      setStage("");
      state.reload();
      onChanged?.();
    } catch (err) {
      notifyError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const missing = (order?.products || []).filter((p) => p.weightMissing || !p.weight);

  const saveWeights = () => {
    const list = missing
      .map((p) => ({ productId: p.productId, skuId: p.skuId, weightKg: Number(weights[`${p.productId}:${p.skuId}`]) }))
      .filter((w) => w.weightKg > 0);
    if (list.length === 0) return notifyError("Enter a weight in kg for at least one item");
    run(() => api.patch(`/admin/orders/${orderId}/weights`, { weights: list }), "Weight saved, shipping updated");
    setWeights({});
  };

  const loadChinaShipping = async () => {
    setChina({ status: "loading" });
    try {
      const { data } = await api.get(`/admin/orders/${orderId}/china-shipping`);
      setChina({ status: "ready", data });
    } catch (err) {
      setChina({ status: "error", message: errorMessage(err) });
    }
  };

  const setStatus = (status, text, success) =>
    run(() => api.patch(`/admin/orders/${orderId}/status`, { status, note: text }), success);

  const approveOrder = () =>
    run(async () => {
      const { data } = await api.patch(`/admin/orders/${orderId}/status`, { status: "Order Placed", note: "Approved by admin" });
      if (data.splitInto) onClose(); // the order now exists as two new IDs
    }, "Order approved (Air and Sea items become two orders)");

  const rejectOrder = async () => {
    const reason = await promptReason("Reject this order?", "Why is it being rejected? The customer can see this.");
    if (reason) setStatus("Cancelled", reason, "Order rejected");
  };

  const saveStage = async () => {
    if (chosenStage === "Cancelled" && !(await confirmAction("Cancel this order?", "The customer will see it as cancelled.", "Cancel order"))) return;
    setStatus(chosenStage, note, "Order status updated");
  };

  const decidePayment = async (action) => {
    let text = paymentNote;
    if (action === "reject") {
      text = (await promptReason("Reject this payment?", "Why is it rejected? The customer can see this.")) || "";
      if (!text) return;
    }
    const done = { approve: "Payment approved", reject: "Payment rejected", pending: "Payment marked pending" }[action];
    run(() => api.patch(`/admin/orders/${orderId}/payment`, { action, note: text }), done);
  };

  return (
    <Drawer
      open={Boolean(orderId)}
      onClose={onClose}
      title={`Order #${orderId || ""}`}
      subtitle={
        order ? (
          <div className="flex flex-wrap items-center gap-2">
            <StatusPill status={order.orderStatus} />
            <PaymentPill status={order.paymentStatus} label={`Payment: ${paymentLabel(order.paymentStatus)}`} />
            <TypeBadge type={order.orderType} />
            <span className="text-xs text-slate-500">{order.orderTimeAndDate || formatDate(order.createdAt)}</span>
          </div>
        ) : null
      }
    >
      <DataState state={state}>
        {order ? (
          <>
            {order.orderStatus === "Pending" ? (
              <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
                <p className="text-sm font-bold text-amber-900">This order is waiting for your approval</p>
                <p className="mt-1 text-sm text-amber-800">Approving places the order. The customer is notified on their timeline.</p>
                <div className="mt-3 flex flex-wrap gap-3">
                  <button className={btnSuccess} disabled={busy} onClick={approveOrder}><Check className="h-4 w-4" /> Approve order</button>
                  <button className={btnDanger} disabled={busy} onClick={rejectOrder}><X className="h-4 w-4" /> Reject</button>
                </div>
              </div>
            ) : null}

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Section title={direct ? "Customer (no account)" : "Customer"}>
                <div className="space-y-2">
                  <InfoRow icon={User}>{customer?.name || "—"}{customer?.userCode ? ` (${customer.userCode})` : ""}</InfoRow>
                  <InfoRow icon={Phone}>
                    {customer?.phone ? <a className="font-semibold text-orange-700 hover:underline" href={`tel:${customer.phone}`}>{customer.phone}</a> : "—"}
                  </InfoRow>
                  {customer?.email ? <InfoRow icon={FileText}>{customer.email}</InfoRow> : null}
                </div>
              </Section>
              <Section title={`Delivery · ${order.pickupType || "Courier"}`}>
                <div className="space-y-2">
                  <InfoRow icon={User}>{order.selectedAddressDetails?.fullName || "—"}</InfoRow>
                  <InfoRow icon={Phone}>{order.selectedAddressDetails?.mobile || "—"}</InfoRow>
                  <InfoRow icon={MapPin}>{order.selectedAddressDetails?.fullAddress || order.address || "—"}</InfoRow>
                </div>
              </Section>
            </div>

            <Section
              title="Items"
              action={<Link to={`/invoice?order=${order.orderId}`} onClick={onClose} className={`${btnSecondary} !h-8 !px-3`}><FileText className="h-4 w-4" /> Invoice</Link>}
            >
              <div className="overflow-x-auto">
                <table className="w-full min-w-[460px] text-sm">
                  <thead>
                    <tr className="text-left text-xs uppercase tracking-wide text-slate-500">
                      <th className="pb-2 font-semibold">Item</th>
                      <th className="pb-2 text-right font-semibold">Price</th>
                      <th className="pb-2 text-right font-semibold">Qty</th>
                      <th className="pb-2 text-right font-semibold">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(order.products || []).map((p) => (
                      <tr key={`${p.productId}-${p.skuId}`} className="border-t border-slate-100 align-top">
                        <td className="py-3 pr-3">
                          <div className="flex gap-3">
                            {firstImage(p) ? <img src={firstImage(p)} alt="" className="h-12 w-12 rounded-lg border border-slate-200 object-cover" /> : null}
                            <div className="min-w-0">
                              <p className="line-clamp-2 font-semibold text-slate-900">{p.title}</p>
                              {p.option ? <p className="text-xs text-slate-500">{p.option}{p.moq > 1 ? <b className="text-amber-700"> · 1688 MOQ {p.moq}</b> : null}{p.shipWay ? ` · By ${p.shipWay === "sea" ? "Sea" : "Air"}` : ""}</p> : null}
                              {p.weight ? <p className="text-xs text-slate-500">{p.weight} kg each</p> : <p className="text-xs font-semibold text-amber-700">Weight missing</p>}
                              {p.priceCny ? <p className="text-xs text-slate-400">1688 price ¥{p.priceCny}</p> : null}
                              {p.note ? <p className="text-xs italic text-slate-600">Note: {p.note}</p> : null}
                            </div>
                          </div>
                        </td>
                        <td className="py-3 text-right">{money(p.price)}</td>
                        <td className="py-3 text-right">{p.quantity}</td>
                        <td className="py-3 text-right font-semibold">{money(p.totalPrice)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="ml-auto mt-3 max-w-xs space-y-1 border-t border-slate-200 pt-3 text-sm">
                <div className="flex justify-between text-slate-600"><span>Subtotal</span><span>{money(order.priceBreakdown?.subtotal)}</span></div>
                <div className="flex justify-between text-slate-600"><span>Shipping + China courier</span><span>{order.charges ? money(order.charges.shippingCharge + order.charges.courierCharge) : order.shipping?.mode === "later" ? "Not set yet" : money(order.priceBreakdown?.deliveryCharge)}</span></div>
                <div className="flex justify-between text-slate-600"><span>Discount{order.couponCode ? ` (${order.couponCode})` : ""}</span><span>-{money(order.priceBreakdown?.discount)}</span></div>
                <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-bold text-slate-900"><span>{order.advancePercent ? `Online advance (${order.advancePercent}%) of ${money(order.totalPrice)}` : "To pay"}</span><span>{money(order.toPay)}</span></div>
              </div>
            </Section>

            {order.shipping?.mode === "later" && !["Pending", "Cancelled"].includes(order.orderStatus) ? (
              <ChargesPanel key={order.orderId} order={order} busy={busy} onSave={(body) => run(() => api.patch(`/admin/orders/${orderId}/charges`, body), "Charges saved")} />
            ) : null}

            {order.weightMissing && missing.length > 0 ? (
              <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
                <p className="text-sm font-bold text-amber-900">Weight needed</p>
                <p className="mt-1 text-sm text-amber-800">1688 has no weight for these items. Enter the real weight (kg per piece). Shipping is recalculated for the customer.</p>
                <div className="mt-3 space-y-2">
                  {missing.map((p) => (
                    <div key={`${p.productId}:${p.skuId}`} className="flex flex-wrap items-center gap-3 rounded-xl bg-white p-3">
                      <div className="min-w-0 flex-1 text-sm">
                        <p className="line-clamp-1 font-semibold text-slate-900">{p.title}</p>
                        <p className="text-xs text-slate-500">{p.option} · {p.quantity} pcs</p>
                      </div>
                      <input
                        className={`${inputCls} !w-32`}
                        type="number" min="0.001" step="0.001" placeholder="kg / piece"
                        aria-label={`Weight in kg for ${p.title}`}
                        value={weights[`${p.productId}:${p.skuId}`] || ""}
                        onChange={(e) => setWeights((w) => ({ ...w, [`${p.productId}:${p.skuId}`]: e.target.value }))}
                      />
                    </div>
                  ))}
                </div>
                <button className={`${btnPrimary} mt-3`} disabled={busy} onClick={saveWeights}>Save weight</button>
              </div>
            ) : null}

            <Section
              title="1688 shipping cost (only you see this)"
              action={<button className={`${btnSecondary} !h-8 !px-3`} onClick={loadChinaShipping} disabled={china.status === "loading"}>{china.status === "loading" ? "Checking..." : china.status === "ready" ? "Refresh" : "Check 1688 cost"}</button>}
            >
              <p className="text-sm text-slate-600">
                Customer pays <b>{money(order.shipping?.cost ?? order.priceBreakdown?.deliveryCharge)}</b> ({order.shipping?.mode === "api_1688" ? "1688 cost x factor" : "fixed rate per kg"}).
              </p>
              {china.status === "error" ? <p role="alert" className="mt-2 text-sm font-semibold text-red-700">{china.message}</p> : null}
              {china.status === "ready" ? (
                <div className="mt-3 space-y-2 text-sm">
                  <p className="text-xs text-slate-500">Sent to province: {china.data.province}</p>
                  {china.data.lines.map((l) => (
                    <div key={l.productId} className="flex items-center justify-between gap-3 rounded-lg bg-slate-50 px-3 py-2">
                      <span className="min-w-0 truncate text-slate-700">{l.title} · {l.quantity} pcs{l.weightKg ? ` · ${l.weightKg} kg` : ""}</span>
                      <span className="shrink-0 font-semibold">{l.error ? "n/a" : `¥${l.feeCny} (${money(l.feeBdt)})`}</span>
                    </div>
                  ))}
                  <div className="flex justify-between border-t border-slate-200 pt-2 font-bold text-slate-900">
                    <span>1688 total</span><span>¥{china.data.totalCny} ({money(china.data.totalBdt)})</span>
                  </div>
                  <p className={`text-xs font-semibold ${china.data.customerPays >= china.data.totalBdt ? "text-green-700" : "text-red-700"}`}>
                    Customer pays {money(china.data.customerPays)}: {china.data.customerPays >= china.data.totalBdt ? "covers" : "is below"} the 1688 cost.
                  </p>
                </div>
              ) : null}
            </Section>

            <Section title="Payment" action={<PaymentPill status={order.paymentStatus} />}>
              <div className="space-y-3">
                {state.data.payments.length === 0 ? (
                  <p className="text-sm text-slate-500">
                    {direct ? "No online payment submitted. Confirm payment with the customer by phone, then mark it below." : "The customer has not submitted payment details yet."}
                  </p>
                ) : null}
                {state.data.payments.map((payment) => <PaymentDetails key={payment._id} payment={payment} />)}
                {order.paymentNote ? <p className="rounded-lg bg-slate-100 px-3 py-2 text-sm text-slate-700">Last note: {order.paymentNote}</p> : null}

                <Field label="Note (optional, shown on the timeline)">
                  <input className={inputCls} value={paymentNote} onChange={(e) => setPaymentNote(e.target.value)} maxLength={500} placeholder="e.g. trx id matched" />
                </Field>
                <div className="flex flex-wrap gap-3">
                  <button className={btnSuccess} disabled={busy || order.paymentStatus === "Paid"} onClick={() => decidePayment("approve")}>Approve</button>
                  <button className={btnSecondary} disabled={busy || order.paymentStatus === "Pending"} onClick={() => decidePayment("pending")}>Mark pending</button>
                  <button className={btnDanger} disabled={busy || order.paymentStatus === "Rejected"} onClick={() => decidePayment("reject")}>Reject</button>
                </div>
              </div>
            </Section>

            {order.orderStatus !== "Pending" ? (
              <Section title="Update order stage">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <Field label="Stage">
                    <select className={inputCls} value={chosenStage} onChange={(e) => setStage(e.target.value)}>
                      {ORDER_STATUSES.map((s) => <option key={s} value={s}>{statusLabel(s)}</option>)}
                    </select>
                  </Field>
                  <Field label="Note for the customer (optional)">
                    <input className={inputCls} value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} placeholder="e.g. Tracking no. 12345" />
                  </Field>
                </div>
                <button className={`${btnPrimary} mt-3`} disabled={busy || chosenStage === order.orderStatus} onClick={saveStage}>Save stage</button>
              </Section>
            ) : null}

            <Section title="Timeline">
              <ol className="space-y-3">
                {[...(order.timeline || [])].reverse().map((t, i) => (
                  <li key={`${t.at}-${i}`} className="flex gap-3">
                    <span className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${t.type === "payment" ? "bg-violet-500" : "bg-orange-500"}`} aria-hidden="true" />
                    <div className="min-w-0 text-sm">
                      <p className="font-semibold text-slate-900">{t.label || statusLabel(t.status)}</p>
                      <p className="text-xs text-slate-500">{formatDate(t.at)} · {t.by}</p>
                      {t.note ? <p className="mt-0.5 text-slate-700">{t.note}</p> : null}
                    </div>
                  </li>
                ))}
                {!order.timeline?.length ? <li className="text-sm text-slate-500">No timeline yet (older order).</li> : null}
              </ol>
            </Section>
          </>
        ) : null}
      </DataState>
    </Drawer>
  );
}
