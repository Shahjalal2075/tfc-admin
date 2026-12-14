import { useEffect, useState } from "react";
import { api } from "../api/client";
import { btnPrimary, Field, inputCls } from "./ui";

const taka = (n) => `৳${Number(n).toLocaleString("en-BD", { maximumFractionDigits: 2 })}`;

export default function ChargesPanel({ order, busy, onSave }) {
  const c = order.charges;
  const [rates, setRates] = useState([]);
  const [weight, setWeight] = useState(c?.weightKg ?? order.shipping?.totalWeight ?? "");
  const [rate, setRate] = useState(c?.ratePerKg ?? "");
  const [custom, setCustom] = useState(Boolean(c));
  const [courier, setCourier] = useState(c?.courierCharge ?? "");
  const way = order.shipWay || order.products?.[0]?.shipWay || "air";

  useEffect(() => {
    api.get("/pricing/config").then((res) => setRates(res.data.ways?.[way]?.rates || [])).catch(() => setRates([]));
  }, [way]);

  const paid = order.paymentStatus === "Paid" ? Number(order.advanceAmount) || 0 : 0;
  const ready = Number(weight) > 0 && Number(rate) > 0 && courier !== "";
  const cod = ready ? Number(order.totalPrice) - paid + Number(weight) * Number(rate) + Number(courier) : null;

  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-3">
      <p className="font-bold text-slate-900">Weight and charges (By {way === "sea" ? "Sea" : "Air"})</p>
      <div className="flex flex-wrap items-end gap-3">
        <Field label="Total weight (kg)"><input className={`${inputCls} !w-32`} type="number" min="0" step="0.001" value={weight} onChange={(e) => setWeight(e.target.value)} /></Field>
        <Field label="Rate per kg">
          <select className={`${inputCls} !w-36`} value={custom ? "custom" : rate} onChange={(e) => { const v = e.target.value; setCustom(v === "custom"); setRate(v === "custom" ? "" : v); }}>
            <option value="">Select</option>
            {rates.map((r) => <option key={r} value={r}>{taka(r)}</option>)}
            <option value="custom">Custom</option>
          </select>
        </Field>
        {custom ? <Field label="Custom rate"><input className={`${inputCls} !w-32`} type="number" min="0" value={rate} onChange={(e) => setRate(e.target.value)} /></Field> : null}
        <Field label="China courier charge"><input className={`${inputCls} !w-36`} type="number" min="0" value={courier} onChange={(e) => setCourier(e.target.value)} /></Field>
      </div>
      {cod !== null ? <p className="text-sm text-slate-700">Cash on delivery will be <b>{taka(cod)}</b></p> : null}
      <button type="button" className={btnPrimary} disabled={!ready || busy} onClick={() => onSave({ weightKg: weight, ratePerKg: rate, courierCharge: courier })}>{c ? "Update charges" : "Confirm charges"}</button>
    </div>
  );
}
