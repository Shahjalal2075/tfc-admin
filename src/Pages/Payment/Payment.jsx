import { useState } from "react";
import { Search } from "lucide-react";
import { api, errorMessage } from "../../api/client";
import OrderDrawer from "../../components/OrderDrawer";
import {
  btnDanger, btnSecondary, btnSuccess, card, DataState, inputCls, PageHeader, PaymentPill, Pagination, StatusPill, Tabs, TypeBadge, thCls, tdCls,
} from "../../components/ui";
import { useApi } from "../../hooks/useApi";
import { formatDate, money } from "../../lib/format";
import { notifyError, notifySuccess, promptReason } from "../../lib/notify";

const METHOD_NAMES = { bkash: "bKash", nagad: "Nagad", bank_deposit: "Bank deposit", wallet: "Wallet" };

const Payment = () => {
  const [tab, setTab] = useState("Pending");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);

  const stats = useApi("/admin/stats");
  const state = useApi("/admin/orders", { paymentStatus: tab, q, page, limit: 12 });
  const list = state.data;
  const byPayment = stats.data?.ordersByPayment || {};

  const refresh = () => {
    state.reload();
    stats.reload();
  };

  const decide = async (order, action) => {
    let note = "";
    if (action === "reject") {
      note = await promptReason("Reject this payment?", "Why is it rejected? The customer can see this.");
      if (!note) return;
    }
    try {
      await api.patch(`/admin/orders/${order.orderId}/payment`, { action, note });
      notifySuccess({ approve: "Payment approved", reject: "Payment rejected", pending: "Payment marked pending" }[action]);
      refresh();
    } catch (err) {
      notifyError(errorMessage(err));
    }
  };

  return (
    <>
      <PageHeader title="Payments" subtitle="Check what customers paid, then approve, reject or keep it pending." />

      <div className={card}>
        <div className="px-2 pt-1">
          <Tabs
            value={tab}
            onChange={(value) => { setTab(value); setPage(1); }}
            items={[
              { value: "Pending", label: "To verify", count: byPayment.Pending || 0 },
              { value: "Due", label: "Unpaid", count: byPayment.Due || 0 },
              { value: "Paid", label: "Approved", count: byPayment.Paid || 0 },
              { value: "Rejected", label: "Rejected", count: byPayment.Rejected || 0 },
            ]}
          />
        </div>

        <div className="p-4">
          <div className="relative md:max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" aria-hidden="true" />
            <input className={`${inputCls} !pl-9`} placeholder="Search order ID, name or phone" aria-label="Search payments"
              defaultValue={q} onKeyDown={(e) => { if (e.key === "Enter") { setQ(e.currentTarget.value.trim()); setPage(1); } }} />
          </div>
        </div>

        <DataState state={state} isEmpty={list && list.items.length === 0} emptyTitle="No orders in this list" emptyHint="Payments customers submit appear under “To verify”.">
          {list ? (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[900px]">
                  <thead className="border-y border-slate-200 bg-slate-50">
                    <tr>
                      <th className={thCls}>Order</th>
                      <th className={thCls}>Customer</th>
                      <th className={thCls}>Method</th>
                      <th className={`${thCls} text-right`}>Amount</th>
                      <th className={thCls}>Payment</th>
                      <th className={thCls}>Order stage</th>
                      <th className={`${thCls} text-right`}>Decision</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {list.items.map((o) => (
                      <tr key={o.orderId} tabIndex={0} onClick={() => setSelected(o.orderId)} onKeyDown={(e) => e.key === "Enter" && setSelected(o.orderId)}
                        className="cursor-pointer outline-none transition hover:bg-slate-50 focus-visible:bg-orange-50/50">
                        <td className={tdCls}><p className="font-semibold text-slate-900">#{o.orderId}</p><TypeBadge type={o.orderType} /></td>
                        <td className={tdCls}><p className="font-medium text-slate-900">{o.contact?.name || "—"}</p><p className="text-xs text-slate-500">{o.contact?.phone}</p></td>
                        <td className={tdCls}>
                          {o.latestPayment ? (
                            <>
                              <p className="font-medium text-slate-900">{METHOD_NAMES[o.latestPayment.paymentMethod] || o.latestPayment.paymentMethod}</p>
                              <p className="text-xs text-slate-500">{o.latestPayment.transactionId ? `Trx ${o.latestPayment.transactionId} · ` : ""}{formatDate(o.latestPayment.submittedAt)}</p>
                            </>
                          ) : <span className="text-xs text-slate-400">Nothing submitted</span>}
                        </td>
                        <td className={`${tdCls} text-right font-semibold text-slate-900`}>{money(o.toPay)}</td>
                        <td className={tdCls}><PaymentPill status={o.paymentStatus} /></td>
                        <td className={tdCls}><StatusPill status={o.orderStatus} /></td>
                        <td className={`${tdCls} text-right`} onClick={(e) => e.stopPropagation()}>
                          <div className="inline-flex gap-2">
                            <button className={`${btnSuccess} !h-8 !px-3`} disabled={o.paymentStatus === "Paid"} onClick={() => decide(o, "approve")}>Approve</button>
                            <button className={`${btnSecondary} !h-8 !px-3`} disabled={o.paymentStatus === "Pending"} onClick={() => decide(o, "pending")}>Pending</button>
                            <button className={`${btnDanger} !h-8 !px-3`} disabled={o.paymentStatus === "Rejected"} onClick={() => decide(o, "reject")}>Reject</button>
                          </div>
                        </td>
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

      <OrderDrawer orderId={selected} onClose={() => setSelected(null)} onChanged={refresh} />
    </>
  );
};

export default Payment;
