import { useState } from "react";
import { Crown } from "lucide-react";
import { api, errorMessage } from "../api/client";
import { btnDanger, btnPrimary, btnSecondary, Field, inputCls, Modal } from "./ui";
import { formatDate } from "../lib/format";
import { notifyError, notifySuccess } from "../lib/notify";

const PLANS = [["1", "1 month"], ["3", "3 months"], ["6", "6 months"], ["12", "12 months"], ["custom", "Custom date"], ["lifetime", "Lifetime"]];
const day = (value) => new Date(value).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Dhaka" });

// Preview only (the server calculates the real date the same way).
const addMonths = (months) => {
  const date = new Date();
  const dayOfMonth = date.getUTCDate();
  date.setUTCDate(1);
  date.setUTCMonth(date.getUTCMonth() + months);
  date.setUTCDate(Math.min(dayOfMonth, new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)).getUTCDate()));
  return date;
};

export default function PremiumPanel({ customer: c, history = [], onChanged }) {
  const [plan, setPlan] = useState("1");
  const [date, setDate] = useState("");
  const [confirm, setConfirm] = useState(null); // "grant" | "remove" | "reject"
  const [busy, setBusy] = useState(false);
  const pending = c.premiumRequest?.status === "pending";
  const active = Boolean(c.premium?.active);
  const url = `/admin/customers/${c.userCode}/premium`;

  const body = plan === "lifetime" ? { lifetime: true } : plan === "custom" ? { until: date } : { months: Number(plan) };
  const endText = plan === "lifetime" ? "never ends" : `ends on ${day(plan === "custom" ? `${date}T12:00:00+06:00` : addMonths(Number(plan)))}`;

  const actions = {
    grant: { title: "Give Premium?", text: `${c.name} (${c.userCode}) gets Premium: ${PLANS.find(([v]) => v === plan)[1]}. It starts today and ${plan === "custom" && !date ? "" : endText}.${c.isPremium ? " This replaces the current period." : ""}`, button: "Yes, give Premium", run: () => api.post(url, body), done: "Premium given" },
    remove: { title: "Remove Premium?", text: `${c.name} (${c.userCode}) becomes a normal member right away.`, button: "Yes, remove", run: () => api.delete(url), done: "Premium removed" },
    reject: { title: "Reject application?", text: `${c.name} (${c.userCode}) stays a normal member and can apply again.`, button: "Yes, reject", run: () => api.post(`${url}/reject`, {}), done: "Application rejected" },
  };
  const current = confirm ? actions[confirm] : null;

  const run = async () => {
    setBusy(true);
    try {
      await current.run();
      notifySuccess(current.done);
      setConfirm(null);
      onChanged();
    } catch (err) {
      notifyError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  let status = "Normal member";
  if (c.isPremium) status = c.premium.until ? `Premium until ${day(c.premium.until)}` : "Premium, lifetime";
  else if (active) status = `Premium expired on ${day(c.premium.until)}`;

  return (
    <div className="rounded-2xl bg-slate-50 p-4 space-y-3">
      <p className="flex items-center gap-2 font-extrabold">
        <Crown className="h-5 w-5 text-amber-500" fill="currentColor" aria-hidden="true" /> {status}
      </p>
      {pending ? <p className="rounded-lg bg-amber-100 px-3 py-2 text-sm font-semibold text-amber-800">Applied for Premium on {formatDate(c.premiumRequest.at)}</p> : null}
      <div className="flex flex-wrap items-end gap-3">
        <Field label="Duration">
          <select className={inputCls} value={plan} onChange={(e) => setPlan(e.target.value)}>
            {PLANS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </Field>
        {plan === "custom" ? (
          <Field label="Last day">
            <input type="date" className={inputCls} value={date} onChange={(e) => setDate(e.target.value)} />
          </Field>
        ) : null}
        <button type="button" className={btnPrimary} disabled={plan === "custom" && !date} onClick={() => setConfirm("grant")}>
          {pending ? "Approve" : "Give Premium"}
        </button>
        {pending ? <button type="button" className={btnDanger} onClick={() => setConfirm("reject")}>Reject</button> : null}
        {active ? <button type="button" className={btnDanger} onClick={() => setConfirm("remove")}>Remove Premium</button> : null}
      </div>
      {history.length ? (
        <ul className="space-y-1 text-xs text-slate-500">
          {history.map((h) => (
            <li key={h.at + h.action}>
              {formatDate(h.at)}: {h.action}{h.plan ? ` (${h.plan}${h.until ? `, until ${day(h.until)}` : ""})` : ""} by {h.by}
            </li>
          ))}
        </ul>
      ) : null}

      <Modal open={Boolean(current)} onClose={() => setConfirm(null)} title={current?.title || ""}>
        <p className="text-sm text-slate-700">{current?.text}</p>
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" className={btnSecondary} onClick={() => setConfirm(null)}>Cancel</button>
          <button type="button" className={btnPrimary} disabled={busy} onClick={run}>{current?.button}</button>
        </div>
      </Modal>
    </div>
  );
}
