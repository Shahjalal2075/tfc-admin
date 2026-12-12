import { useState } from "react";
import { Link } from "react-router-dom";
import { Banknote, Check, ClipboardCheck, CreditCard, Scale, ShoppingBag, Users, Zap } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { api, errorMessage } from "../../api/client";
import OrderDrawer from "../../components/OrderDrawer";
import { btnSecondary, btnSuccess, card, DataState, PageHeader, PaymentPill, StatCard, StatusPill, TypeBadge } from "../../components/ui";
import { useApi } from "../../hooks/useApi";
import { formatDate, money, ORDER_STATUSES, orderTone, statusLabel } from "../../lib/format";
import { notifyError, notifySuccess } from "../../lib/notify";

const RANGES = [["daily", "Last 30 days"], ["monthly", "By month"]];

const Overview = () => {
  const [range, setRange] = useState("daily");
  const [selected, setSelected] = useState(null);
  const stats = useApi("/admin/stats");
  const pending = useApi("/admin/orders", { status: "Pending", limit: 5 });
  const s = stats.data;

  const series = (range === "daily" ? s?.daily : s?.monthly || [])?.map((d) => ({
    label: range === "daily" ? d.day.slice(5) : d.month,
    orders: d.orders,
    revenue: d.revenue,
  })) || [];

  const refresh = () => {
    stats.reload();
    pending.reload();
  };

  const approve = async (order) => {
    try {
      await api.patch(`/admin/orders/${order.orderId}/status`, { status: "Order Placed", note: "Approved by admin" });
      notifySuccess("Order approved and placed");
      refresh();
    } catch (err) {
      notifyError(errorMessage(err));
    }
  };

  const maxStage = Math.max(1, ...ORDER_STATUSES.map((st) => s?.ordersByStatus?.[st] || 0));

  return (
    <>
      <PageHeader title="Overview" subtitle="What needs your attention today." />

      <DataState state={stats}>
        {s ? (
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              <StatCard label="Waiting for approval" value={s.totals.pendingApproval} hint="New orders to approve" icon={ClipboardCheck} tone="amber" to="/orders?tab=pending" />
              <StatCard label="Payments to verify" value={s.totals.paymentsToVerify} hint="Customers submitted payment" icon={CreditCard} tone="orange" to="/payment" />
              <StatCard label="Weight needed" value={s.totals.weightAlerts} hint="Orders with a product weight missing" icon={Scale} tone="orange" to="/orders?tab=weight" />
              <StatCard label="Direct orders" value={s.totals.directOrders} hint="Placed without an account" icon={Zap} tone="violet" to="/orders?tab=direct" />
              <StatCard label="Revenue (approved payments)" value={money(s.totals.revenue)} icon={Banknote} tone="green" />
              <StatCard label="Total orders" value={s.totals.orders} icon={ShoppingBag} tone="blue" to="/orders" />
              <StatCard label="Customers" value={s.totals.customers} icon={Users} tone="slate" to="/customers" />
            </div>

            <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
              <section className={`${card} p-5 xl:col-span-2`}>
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-base font-bold text-slate-900">Orders &amp; revenue</h2>
                  <div className="inline-flex rounded-lg bg-slate-100 p-1">
                    {RANGES.map(([value, label]) => (
                      <button key={value} aria-pressed={range === value} onClick={() => setRange(value)}
                        className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${range === value ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-800"}`}>
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
                {series.length === 0 ? (
                  <p className="py-16 text-center text-sm text-slate-500">No orders in this period yet.</p>
                ) : (
                  <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                    <div className="h-60" role="img" aria-label="Orders chart">
                      <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Orders</p>
                      <ResponsiveContainer width="100%" height="90%">
                        <BarChart data={series}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                          <XAxis dataKey="label" fontSize={12} stroke="#94a3b8" tickLine={false} axisLine={false} />
                          <YAxis allowDecimals={false} fontSize={12} stroke="#94a3b8" tickLine={false} axisLine={false} />
                          <Tooltip cursor={{ fill: "#f1f5f9" }} />
                          <Bar dataKey="orders" fill="#ea580c" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="h-60" role="img" aria-label="Revenue chart">
                      <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Revenue</p>
                      <ResponsiveContainer width="100%" height="90%">
                        <LineChart data={series}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                          <XAxis dataKey="label" fontSize={12} stroke="#94a3b8" tickLine={false} axisLine={false} />
                          <YAxis fontSize={12} stroke="#94a3b8" tickLine={false} axisLine={false} />
                          <Tooltip formatter={(v) => money(v)} />
                          <Line type="monotone" dataKey="revenue" stroke="#0f172a" strokeWidth={2.5} dot={{ r: 3 }} />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                )}
              </section>

              <section className={`${card} p-5`}>
                <h2 className="mb-4 text-base font-bold text-slate-900">Orders by stage</h2>
                <ul className="space-y-3">
                  {ORDER_STATUSES.map((st) => {
                    const count = s.ordersByStatus[st] || 0;
                    return (
                      <li key={st}>
                        <Link to={`/orders?status=${encodeURIComponent(st)}`} className="block">
                          <div className="mb-1 flex items-center justify-between text-sm">
                            <span className="font-medium text-slate-700">{statusLabel(st)}</span>
                            <span className="font-bold text-slate-900">{count}</span>
                          </div>
                          <div className="h-1.5 rounded-full bg-slate-100">
                            <div className={`h-1.5 rounded-full ${orderTone(st).dot}`} style={{ width: `${(count / maxStage) * 100}%` }} />
                          </div>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </section>
            </div>
          </div>
        ) : null}
      </DataState>

      <section className={`${card} mt-6`}>
        <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
          <h2 className="text-base font-bold text-slate-900">Waiting for approval</h2>
          <Link to="/orders?tab=pending" className="text-sm font-semibold text-orange-700 hover:underline">View all</Link>
        </div>
        <DataState state={pending} isEmpty={pending.data && pending.data.items.length === 0} emptyTitle="All caught up" emptyHint="New orders that need approval will show here.">
          <ul className="divide-y divide-slate-100">
            {(pending.data?.items || []).map((o) => (
              <li key={o.orderId} className="flex flex-wrap items-center gap-3 px-5 py-3">
                <button onClick={() => setSelected(o.orderId)} className="min-w-0 flex-1 text-left">
                  <p className="flex flex-wrap items-center gap-2 text-sm font-semibold text-slate-900">#{o.orderId} <TypeBadge type={o.orderType} /></p>
                  <p className="truncate text-xs text-slate-500">{o.contact?.name || "—"} · {o.contact?.phone} · {formatDate(o.createdAt || o.orderTimeAndDate)}</p>
                </button>
                <span className="text-sm font-bold text-slate-900">{money(o.toPay)}</span>
                <PaymentPill status={o.paymentStatus} />
                <StatusPill status={o.orderStatus} />
                <button className={`${btnSuccess} !h-8 !px-3`} onClick={() => approve(o)}><Check className="h-4 w-4" /> Approve</button>
                <button className={`${btnSecondary} !h-8 !px-3`} onClick={() => setSelected(o.orderId)}>Review</button>
              </li>
            ))}
          </ul>
        </DataState>
      </section>

      <OrderDrawer orderId={selected} onClose={() => setSelected(null)} onChanged={refresh} />
    </>
  );
};

export default Overview;
