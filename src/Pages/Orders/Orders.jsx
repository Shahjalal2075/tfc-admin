import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Check, Search } from "lucide-react";
import { api, errorMessage } from "../../api/client";
import OrderDrawer from "../../components/OrderDrawer";
import {
  btnSuccess, btnDanger, card, DataState, inputCls, PageHeader, PaymentPill, Pagination, StatusPill, Tabs, TypeBadge, thCls, tdCls,
} from "../../components/ui";
import { useApi } from "../../hooks/useApi";
import { formatDate, money, ORDER_STATUSES, statusLabel } from "../../lib/format";
import { notifyError, notifySuccess, promptReason } from "../../lib/notify";

const PAGE_SIZE = 15;

const Orders = () => {
  const [params, setParams] = useSearchParams();
  const [selected, setSelected] = useState(null);
  const tab = params.get("tab") || "all";
  const q = params.get("q") || "";
  const status = params.get("status") || "";
  const paymentStatus = params.get("payment") || "";
  const page = Number(params.get("page")) || 1;

  const update = (patch) => {
    const next = new URLSearchParams(params);
    Object.entries({ page: 1, ...patch }).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    setParams(next, { replace: true });
  };

  const stats = useApi("/admin/stats");
  const filters = {
    q,
    status: tab === "pending" ? "Pending" : status,
    paymentStatus,
    orderType: tab === "direct" ? "direct" : "",
    weightMissing: tab === "weight" ? "true" : "",
    page,
    limit: PAGE_SIZE,
  };
  const state = useApi("/admin/orders", filters);
  const list = state.data;
  const totals = stats.data?.totals;

  const refresh = () => {
    state.reload();
    stats.reload();
  };

  const quickStatus = async (order, nextStatus, note, success) => {
    try {
      await api.patch(`/admin/orders/${order.orderId}/status`, { status: nextStatus, note });
      notifySuccess(success);
      refresh();
    } catch (err) {
      notifyError(errorMessage(err));
    }
  };

  const reject = async (order) => {
    const reason = await promptReason("Reject this order?", "Why is it being rejected? The customer can see this.");
    if (reason) quickStatus(order, "Cancelled", reason, "Order rejected");
  };

  return (
    <>
      <PageHeader title="Orders" subtitle="Approve new orders, then follow them until delivery." />

      <div className={card}>
        <div className="px-2 pt-1">
          <Tabs
            value={tab}
            onChange={(value) => update({ tab: value === "all" ? "" : value, status: "" })}
            items={[
              { value: "all", label: "All orders", count: totals?.orders },
              { value: "pending", label: "Pending approval", count: totals?.pendingApproval },
              { value: "direct", label: "Direct orders", count: totals?.directOrders },
              { value: "weight", label: "Weight needed", count: totals?.weightAlerts },
            ]}
          />
        </div>

        <div className="grid grid-cols-1 gap-3 p-4 md:grid-cols-[1fr_200px_200px]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" aria-hidden="true" />
            <input
              className={`${inputCls} !pl-9`}
              placeholder="Search order ID, name, phone or address"
              aria-label="Search orders"
              defaultValue={q}
              key={q}
              onKeyDown={(e) => e.key === "Enter" && update({ q: e.currentTarget.value.trim() })}
              onBlur={(e) => e.currentTarget.value.trim() !== q && update({ q: e.currentTarget.value.trim() })}
            />
          </div>
          <select className={inputCls} aria-label="Order stage" value={tab === "pending" ? "Pending" : status} disabled={tab === "pending"} onChange={(e) => update({ status: e.target.value })}>
            <option value="">All stages</option>
            {ORDER_STATUSES.map((s) => <option key={s} value={s}>{statusLabel(s)}</option>)}
          </select>
          <select className={inputCls} aria-label="Payment status" value={paymentStatus} onChange={(e) => update({ payment: e.target.value })}>
            <option value="">All payments</option>
            <option value="Due">Unpaid</option>
            <option value="Pending">Pending</option>
            <option value="Paid">Approved</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>

        <DataState state={state} isEmpty={list && list.items.length === 0} emptyTitle="No orders found" emptyHint="Try a different tab, search or filter.">
          {list ? (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[920px]">
                  <thead className="border-y border-slate-200 bg-slate-50">
                    <tr>
                      <th className={thCls}>Order</th>
                      <th className={thCls}>Customer</th>
                      <th className={thCls}>Date</th>
                      <th className={`${thCls} text-right`}>Total</th>
                      <th className={thCls}>Payment</th>
                      <th className={thCls}>Stage</th>
                      <th className={`${thCls} text-right`}>Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {list.items.map((o) => (
                      <tr
                        key={o.orderId}
                        tabIndex={0}
                        onClick={() => setSelected(o.orderId)}
                        onKeyDown={(e) => e.key === "Enter" && setSelected(o.orderId)}
                        className="cursor-pointer outline-none transition hover:bg-slate-50 focus-visible:bg-orange-50/50"
                      >
                        <td className={tdCls}>
                          <p className="font-semibold text-slate-900">#{o.orderId}</p>
                          <TypeBadge type={o.orderType} />
                          {o.weightMissing ? <span className="ml-1 inline-flex items-center rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800 ring-1 ring-inset ring-amber-600/25">Weight needed</span> : null}
                        </td>
                        <td className={tdCls}>
                          <p className="font-medium text-slate-900">{o.contact?.name || "—"}</p>
                          <p className="text-xs text-slate-500">{o.contact?.phone}{o.contact?.district ? ` · ${o.contact.district}` : ""}</p>
                        </td>
                        <td className={`${tdCls} whitespace-nowrap`}>{formatDate(o.createdAt || o.orderTimeAndDate)}</td>
                        <td className={`${tdCls} text-right font-semibold text-slate-900`}>{money(o.toPay)}</td>
                        <td className={tdCls}><PaymentPill status={o.paymentStatus} /></td>
                        <td className={tdCls}><StatusPill status={o.orderStatus} /></td>
                        <td className={`${tdCls} text-right`} onClick={(e) => e.stopPropagation()}>
                          {o.orderStatus === "Pending" ? (
                            <div className="inline-flex gap-2">
                              <button className={`${btnSuccess} !h-8 !px-3`} onClick={() => quickStatus(o, "Order Placed", "Approved by admin", "Order approved and placed")}>
                                <Check className="h-4 w-4" /> Approve
                              </button>
                              <button className={`${btnDanger} !h-8 !px-3`} onClick={() => reject(o)}>Reject</button>
                            </div>
                          ) : (
                            <button className="text-sm font-semibold text-orange-700 hover:underline" onClick={() => setSelected(o.orderId)}>View</button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Pagination page={list.page} pages={list.pages} total={list.total} onChange={(p) => update({ page: p })} />
            </>
          ) : null}
        </DataState>
      </div>

      <OrderDrawer orderId={selected} onClose={() => setSelected(null)} onChanged={refresh} />
    </>
  );
};

export default Orders;
