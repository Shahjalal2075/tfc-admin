import { useState } from "react";
import { Link } from "react-router-dom";
import { api, errorMessage } from "../../api/client";
import { btnPrimary, DataState, Field, card, inputCls, Modal, Pagination, StatusPill, Tabs } from "../../components/ui";
import PremiumPanel from "../../components/PremiumPanel";
import { Crown } from "lucide-react";
import { useApi } from "../../hooks/useApi";
import { formatDate, money } from "../../lib/format";
import { notifyError, notifySuccess } from "../../lib/notify";

const REASONS = ["Top-up", "Refund", "Adjustment", "Bonus"];

function CustomerModal({ userCode, onClose, onChanged }) {
  const state = useApi(userCode ? `/admin/customers/${userCode}` : null);
  const [form, setForm] = useState({ type: "credit", amount: "", reason: "Top-up", note: "" });
  const [busy, setBusy] = useState(false);
  const c = state.data?.customer;

  const set = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api.post(`/admin/customers/${userCode}/wallet`, { ...form, amount: Number(form.amount) });
      notifySuccess("Wallet updated");
      setForm((f) => ({ ...f, amount: "", note: "" }));
      state.reload();
      onChanged?.();
    } catch (err) {
      notifyError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open={Boolean(userCode)} onClose={onClose} title={c ? c.name : "Customer"} wide>
      <DataState state={state}>
        {c ? (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div className="rounded-2xl bg-slate-50 p-4 space-y-1">
                <p><b>Code:</b> {c.userCode}</p>
                <p><b>Email:</b> {c.email}</p>
                <p><b>Phone:</b> {c.phone || "—"}</p>
                <p><b>Joined:</b> {c.joined || "—"}</p>
              </div>
              <div className="rounded-2xl bg-slate-50 p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Wallet balance</p>
                <p className="text-3xl font-extrabold mt-1">{money(c.walletBalance)}</p>
              </div>
            </div>

            <PremiumPanel key={c.userCode} customer={c} history={state.data.premiumHistory} onChanged={() => { state.reload(); onChanged?.(); }} />

            <form onSubmit={submit} className="rounded-2xl bg-slate-50 p-4 space-y-3">
              <p className="font-extrabold">Add or deduct wallet money</p>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <Field label="Type">
                  <select className={inputCls} name="type" value={form.type} onChange={set}>
                    <option value="credit">Add (credit)</option>
                    <option value="debit">Deduct (debit)</option>
                  </select>
                </Field>
                <Field label="Amount (৳)">
                  <input className={inputCls} name="amount" type="number" min="0.01" step="0.01" required value={form.amount} onChange={set} />
                </Field>
                <Field label="Reason">
                  <select className={inputCls} name="reason" value={form.reason} onChange={set}>
                    {REASONS.map((r) => <option key={r}>{r}</option>)}
                  </select>
                </Field>
                <Field label="Note">
                  <input className={inputCls} name="note" value={form.note} onChange={set} maxLength={300} />
                </Field>
              </div>
              <button className={btnPrimary} disabled={busy}>Save transaction</button>
            </form>

            <div>
              <p className="font-extrabold mb-2">Wallet history</p>
              {state.data.transactions.length === 0 ? <p className="text-sm text-slate-500">No transactions yet.</p> : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm min-w-[520px]">
                    <thead><tr className="text-left text-xs uppercase tracking-wider text-slate-500"><th className="pb-2">Date</th><th className="pb-2">Reason</th><th className="pb-2 text-right">Amount</th><th className="pb-2 text-right">Balance</th></tr></thead>
                    <tbody>
                      {state.data.transactions.map((t) => (
                        <tr key={t.txId} className="border-t border-slate-200">
                          <td className="py-2">{formatDate(t.createdAt)}</td>
                          <td className="py-2">{t.reason}{t.note ? ` · ${t.note}` : ""}</td>
                          <td className={`py-2 text-right font-semibold ${t.type === "credit" ? "text-green-800" : "text-red-800"}`}>{t.type === "credit" ? "+" : "-"}{money(t.amount)}</td>
                          <td className="py-2 text-right">{money(t.balanceAfter)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div>
              <p className="font-extrabold mb-2">Orders ({state.data.orders.length})</p>
              <div className="flex flex-wrap gap-2">
                {state.data.orders.map((o) => (
                  <Link key={o.orderId} to={`/orders?q=${o.orderId}`} className="rounded-2xl bg-slate-50 hover:bg-slate-50 px-3 py-2 text-sm flex items-center gap-2">
                    #{o.orderId} <StatusPill status={o.orderStatus} />
                  </Link>
                ))}
              </div>
            </div>
          </div>
        ) : null}
      </DataState>
    </Modal>
  );
}

const Customers = () => {
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);
  const [premium, setPremium] = useState("");
  const state = useApi("/admin/customers", { q, page, limit: 15, premium });
  const list = state.data;

  const counts = list?.premiumCounts;
  const tabs = [
    { value: "", label: "All" },
    { value: "premium", label: "Premium", count: counts?.premium },
    { value: "expired", label: "Expired", count: counts?.expired },
    { value: "applications", label: "Applications", count: counts?.applications },
  ];

  return (
    <div className={`${card} p-5 sm:p-6`}>
      <div className="mb-4">
        <Tabs value={premium} items={tabs} onChange={(value) => { setPremium(value); setPage(1); }} />
      </div>
      <input className={`${inputCls} md:max-w-sm`} placeholder="Search name, email, phone or code" aria-label="Search customers"
        defaultValue={q} onKeyDown={(e) => { if (e.key === "Enter") { setQ(e.currentTarget.value.trim()); setPage(1); } }} />

      <div className="mt-5">
        <DataState state={state} isEmpty={list && list.items.length === 0} emptyTitle="No customers found">
          {list ? (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-sm min-w-[680px]">
                  <thead><tr className="text-left text-xs uppercase tracking-wider text-slate-500">
                    <th className="pb-3">Customer</th><th className="pb-3">Contact</th><th className="pb-3">Joined</th>
                    <th className="pb-3 text-right">Orders</th><th className="pb-3 text-right">Wallet</th>
                  </tr></thead>
                  <tbody>
                    {list.items.map((u) => (
                      <tr key={u.userCode} tabIndex={0} role="button" onClick={() => setSelected(u.userCode)}
                        onKeyDown={(e) => e.key === "Enter" && setSelected(u.userCode)}
                        className="border-t border-slate-200 cursor-pointer hover:bg-slate-50 focus:bg-slate-50 outline-none">
                        <td className="py-3"><p className="flex items-center gap-1.5 font-extrabold">{u.name}{u.isPremium ? <Crown className="h-4 w-4 text-amber-500" fill="currentColor" aria-label="Premium" /> : null}</p>{u.premiumRequest?.status === "pending" ? <span className="text-xs font-semibold text-amber-700">Applied {formatDate(u.premiumRequest.at)}</span> : null}<p className="text-xs text-slate-500">{u.userCode}{u.role === "admin" ? " · admin" : ""}</p></td>
                        <td className="py-3"><p>{u.email}</p><p className="text-xs text-slate-500">{u.phone}</p></td>
                        <td className="py-3">{u.joined || "—"}</td>
                        <td className="py-3 text-right">{u.orderCount}</td>
                        <td className="py-3 text-right font-semibold">{money(u.walletBalance)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Pagination page={list.page} pages={list.pages} total={list.total} onChange={setPage} />
            </>
          ) : null}
        </DataState>
      </div>

      <CustomerModal userCode={selected} onClose={() => setSelected(null)} onChanged={state.reload} />
    </div>
  );
};

export default Customers;
