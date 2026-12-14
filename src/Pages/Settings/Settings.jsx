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
  weightNote: p.weightNote || "",
  advancePercent: p.advancePercent,
  ways: Object.fromEntries(Object.entries(p.ways).map(([key, way]) => [key, { ...way, rates: way.rates.join(", ") }])),
});
const WAY_FIELDS = [["rates", "Rate per kg (BDT)"], ["days", "Delivery days"], ["discountPercent", "Product discount %"], ["minKg", "Minimum kg to order"], ["minAmount", "Minimum amount to order (৳)"]];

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
        </div>
        <Hint>1688 shows several prices by quantity. Choose which one customers see, the discount is set separately for By Air and By Sea below.</Hint>
        <p className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-700">
          Example: a 1688 price of ¥{exampleCny} is shown to customers as <b>{money(examplePrice)}</b>
          {discount > 0 ? ` (from ${money(exampleCny * rate)})` : ""}.
        </p>
      </section>

      <section className={`${card} p-5`}>
        <Field label="Advance to pay with the order (% of product price)">
          <input className={`${inputCls} !w-40`} type="number" min="1" max="100" name="advancePercent" value={form.advancePercent} onChange={set} />
        </Field>
        <Hint>The rest, plus shipping and China courier charge, is cash on delivery.</Hint>
        <FieldError message={errors.advancePercent} />
      </section>
      {["air", "sea"].map((key) => (
        <section key={key} className={`${card} p-5`}>
          <h2 className="text-base font-bold text-slate-900">{key === "air" ? "By Air" : "By Sea"}</h2>
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
            {WAY_FIELDS.map(([name, label]) => (
              <Field key={name} label={label}>
                <input className={inputCls} value={form.ways[key][name]} onChange={(e) => setForm((f) => ({ ...f, ways: { ...f.ways, [key]: { ...f.ways[key], [name]: e.target.value } } }))} />
              </Field>
            ))}
          </div>
          <Hint>{key === "air" ? "Several rates: separate with commas, for example 770, 1170." : "One rate only. Customers see it as the starting price."}</Hint>
          <FieldError message={errors[key]} />
        </section>
      ))}
      <section className={`${card} p-5`}>
        <Field label="Weight note shown to customers">
          <textarea className={`${inputCls} !h-24 py-2`} name="weightNote" value={form.weightNote} onChange={set} />
        </Field>
        <FieldError message={errors.weightNote} />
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
