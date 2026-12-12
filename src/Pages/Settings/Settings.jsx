import { useState } from "react";
import { AlertTriangle, Loader2 } from "lucide-react";
import { api, errorMessage } from "../../api/client";
import { btnPrimary, card, DataState, Field, inputCls, PageHeader } from "../../components/ui";
import { useApi } from "../../hooks/useApi";
import { money } from "../../lib/format";
import { notifyError, notifySuccess } from "../../lib/notify";

const toForm = (p) => ({
  cnyToBdt: String(p.cnyToBdt),
  tierMode: p.tierMode,
  discountPercent: String(p.discountPercent),
  shippingMode: p.shippingMode,
  ratePerKg: String(p.ratePerKg),
  minBillableKg: String(p.minBillableKg),
  apiShippingFactor: String(p.apiShippingFactor),
  chinaProvince: p.chinaProvince,
});

const Hint = ({ children }) => <p className="mt-1 text-xs text-slate-500">{children}</p>;
const FieldError = ({ message }) => (message ? <p role="alert" className="mt-1 text-xs font-semibold text-red-600">{message}</p> : null);

function PricingForm({ pricing, onSaved }) {
  const [form, setForm] = useState(() => toForm(pricing));
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const set = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  // Live example so the admin sees what customers will pay
  const rate = Number(form.cnyToBdt) || 0;
  const discount = Number(form.discountPercent) || 0;
  const exampleCny = 10;
  const examplePrice = exampleCny * rate * (1 - discount / 100);
  const exampleWeight = 1.2;
  const billable = Math.max(exampleWeight, Number(form.minBillableKg) || 0);

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    try {
      const { data } = await api.put("/admin/settings/pricing", form);
      notifySuccess("Settings saved");
      onSaved(data);
    } catch (err) {
      if (err.response?.data?.errors) setErrors(err.response.data.errors);
      notifyError(err.response?.data?.errors ? "Please check the highlighted fields" : errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={save} className="space-y-6">
      {!pricing.configured ? (
        <div role="alert" className="flex gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <p><b>Set the CNY rate and save.</b> Until you save, the website uses a placeholder rate ({pricing.cnyToBdt}) for every price.</p>
        </div>
      ) : null}

      <section className={`${card} p-5`}>
        <h2 className="text-base font-bold text-slate-900">Product price</h2>
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
          <Field label="1 CNY = ? BDT">
            <input className={inputCls} name="cnyToBdt" type="number" step="0.01" min="0.01" value={form.cnyToBdt} onChange={set} required />
            <FieldError message={errors.cnyToBdt} />
          </Field>
          <Field label="Which 1688 price to use">
            <select className={inputCls} name="tierMode" value={form.tierMode} onChange={set}>
              <option value="max">Highest tier price (single piece)</option>
              <option value="min">Lowest tier price (best bulk price)</option>
            </select>
            <FieldError message={errors.tierMode} />
          </Field>
          <Field label="Discount on that price (%)">
            <input className={inputCls} name="discountPercent" type="number" step="0.1" min="0" max="90" value={form.discountPercent} onChange={set} />
            <FieldError message={errors.discountPercent} />
          </Field>
        </div>
        <Hint>1688 shows several prices by quantity. Choose which one customers see, then optionally take a % off it. The website shows the old price crossed out when a discount is set.</Hint>
        <p className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-700">
          Example: a 1688 price of ¥{exampleCny} is shown to customers as <b>{money(examplePrice)}</b>
          {discount > 0 ? ` (from ${money(exampleCny * rate)})` : ""}.
        </p>
      </section>

      <section className={`${card} p-5`}>
        <h2 className="text-base font-bold text-slate-900">Shipping cost for customers</h2>
        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
          {[
            ["fixed", "Fixed rate per kg", "Customer pays the rate below x the order's total weight."],
            ["api_1688", "1688 shipping cost", "Customer pays what 1688 charges, multiplied by the factor below."],
          ].map(([value, title, text]) => (
            <label key={value} className={`flex cursor-pointer gap-3 rounded-xl border p-4 ${form.shippingMode === value ? "border-orange-500 bg-orange-50" : "border-slate-200 hover:bg-slate-50"}`}>
              <input type="radio" name="shippingMode" value={value} checked={form.shippingMode === value} onChange={set} className="mt-1 accent-orange-600" />
              <span><span className="block text-sm font-bold text-slate-900">{title}</span><span className="block text-xs text-slate-600">{text}</span></span>
            </label>
          ))}
        </div>
        <FieldError message={errors.shippingMode} />

        {form.shippingMode === "fixed" ? (
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            <Field label="Rate per kg (BDT)">
              <input className={inputCls} name="ratePerKg" type="number" step="1" min="0" value={form.ratePerKg} onChange={set} />
              <FieldError message={errors.ratePerKg} />
            </Field>
            <Field label="Minimum weight charged (kg)">
              <input className={inputCls} name="minBillableKg" type="number" step="0.1" min="0" value={form.minBillableKg} onChange={set} />
              <Hint>A light order is still charged for at least this weight.</Hint>
              <FieldError message={errors.minBillableKg} />
            </Field>
            <p className="rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-700 md:col-span-2">
              Example: an order of {exampleWeight} kg is charged for <b>{billable} kg = {money(billable * (Number(form.ratePerKg) || 0))}</b>.
            </p>
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            <Field label="Factor on the 1688 cost">
              <input className={inputCls} name="apiShippingFactor" type="number" step="0.01" min="0.01" value={form.apiShippingFactor} onChange={set} />
              <Hint>If 1688's cost is ৳1000 (after the CNY rate) and the factor is 0.8, the customer pays ৳800.</Hint>
              <FieldError message={errors.apiShippingFactor} />
            </Field>
            <Field label="China warehouse province">
              <input className={inputCls} name="chinaProvince" value={form.chinaProvince} onChange={set} />
              <Hint>1688 needs the province the goods are sent to (for example Guangdong).</Hint>
              <FieldError message={errors.chinaProvince} />
            </Field>
          </div>
        )}
        {form.shippingMode === "fixed" ? (
          <div className="mt-4 max-w-sm">
            <Field label="China warehouse province (for the 1688 cost you see as admin)">
              <input className={inputCls} name="chinaProvince" value={form.chinaProvince} onChange={set} />
              <FieldError message={errors.chinaProvince} />
            </Field>
          </div>
        ) : null}
        <p className="mt-4 text-xs text-slate-500">
          If a product has no weight, the customer sees "weight is not fixed" and you get an alert on the order to enter the real weight.
        </p>
      </section>

      <div className="flex justify-end">
        <button className={btnPrimary} disabled={busy}>
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Save settings
        </button>
      </div>
    </form>
  );
}

const Settings = () => {
  const state = useApi("/admin/settings");
  const [saved, setSaved] = useState(null); // the newest settings after the admin pressed Save
  const pricing = saved || state.data?.pricing;

  return (
    <>
      <PageHeader title="Pricing & Shipping" subtitle="Control the CNY rate, which price customers see, the discount and the shipping cost." />
      <DataState state={state}>
        {pricing ? <PricingForm key={pricing.updatedAt || "initial"} pricing={pricing} onSaved={setSaved} /> : null}
      </DataState>
    </>
  );
};

export default Settings;
