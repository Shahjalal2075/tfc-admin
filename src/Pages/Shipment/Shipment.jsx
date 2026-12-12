import { useState } from "react";
import { api, errorMessage } from "../../api/client";
import OrderDrawer from "../../components/OrderDrawer";
import { btnPrimary, DataState, card, inputCls, btnSecondary, StatusPill, TypeBadge } from "../../components/ui";
import { useApi } from "../../hooks/useApi";
import { formatDate, money, ORDER_STATUSES, SHIPMENT_STAGES, statusLabel } from "../../lib/format";
import { notifyError, notifySuccess } from "../../lib/notify";

const Shipment = () => {
  const [stage, setStage] = useState(SHIPMENT_STAGES[0]);
  const [picked, setPicked] = useState([]);
  const [target, setTarget] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [selected, setSelected] = useState(null);

  const stats = useApi("/admin/stats");
  const state = useApi("/admin/orders", { status: stage, limit: 100 });
  const items = state.data?.items || [];

  const chooseStage = (s) => {
    setStage(s);
    setPicked([]);
    setTarget("");
  };
  const toggle = (id) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  const allPicked = items.length > 0 && picked.length === items.length;

  const move = async () => {
    setBusy(true);
    try {
      const { data } = await api.post("/admin/orders/bulk-status", { orderIds: picked, status: target, note });
      notifySuccess(`${data.updated.length} order(s) moved to ${statusLabel(target)}`);
      setPicked([]);
      setNote("");
      state.reload();
      stats.reload();
    } catch (err) {
      notifyError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
        {SHIPMENT_STAGES.map((s) => (
          <button key={s} onClick={() => chooseStage(s)} aria-pressed={stage === s}
            className={`${card} p-4 text-left transition ${stage === s ? "!border-orange-300 !bg-orange-50" : "hover:!bg-slate-50"}`}>
            <p className="text-xs font-bold text-slate-500">{statusLabel(s)}</p>
            <p className="mt-1 text-2xl font-extrabold">{stats.data?.ordersByStatus?.[s] ?? "–"}</p>
          </button>
        ))}
      </div>

      <div className={`${card} p-5 sm:p-6`}>
        <h2 className="font-extrabold text-lg">{statusLabel(stage)}</h2>

        {picked.length > 0 ? (
          <div className="mt-4 rounded-2xl bg-slate-50 p-4 grid grid-cols-1 md:grid-cols-[1fr_1fr_auto] gap-3 items-end">
            <select className={inputCls} aria-label="Move selected orders to" value={target} onChange={(e) => setTarget(e.target.value)}>
              <option value="">Move {picked.length} selected to…</option>
              {ORDER_STATUSES.filter((s) => s !== stage && s !== "Pending").map((s) => <option key={s} value={s}>{statusLabel(s)}</option>)}
            </select>
            <input className={inputCls} placeholder="Note for customers (optional)" value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} />
            <button className={btnPrimary} disabled={!target || busy} onClick={move}>Move orders</button>
          </div>
        ) : null}

        <div className="mt-4">
          <DataState state={state} isEmpty={items.length === 0} emptyTitle={`No orders in “${statusLabel(stage)}”`}>
            <div className="overflow-x-auto">
              <table className="w-full text-sm min-w-[640px]">
                <thead>
                  <tr className="text-left text-xs uppercase tracking-wider text-slate-500">
                    <th className="pb-3 w-10">
                      <input type="checkbox" aria-label="Select all" checked={allPicked} onChange={() => setPicked(allPicked ? [] : items.map((o) => o.orderId))} />
                    </th>
                    <th className="pb-3">Order</th><th className="pb-3">Customer</th><th className="pb-3">Placed</th>
                    <th className="pb-3 text-right">Items</th><th className="pb-3 text-right">Total</th><th className="pb-3" />
                  </tr>
                </thead>
                <tbody>
                  {items.map((o) => (
                    <tr key={o.orderId} className="border-t border-slate-200">
                      <td className="py-3"><input type="checkbox" aria-label={`Select order ${o.orderId}`} checked={picked.includes(o.orderId)} onChange={() => toggle(o.orderId)} /></td>
                      <td className="py-3 font-semibold text-slate-900">#{o.orderId} <TypeBadge type={o.orderType} /></td>
                      <td className="py-3"><p className="font-medium text-slate-900">{o.contact?.name || "—"}</p><p className="text-xs text-slate-500">{o.contact?.phone}</p></td>
                      <td className="py-3">{formatDate(o.createdAt || o.orderTimeAndDate)}</td>
                      <td className="py-3 text-right">{(o.products || []).reduce((n, p) => n + Number(p.quantity || 0), 0)}</td>
                      <td className="py-3 text-right font-semibold">{money(o.toPay)}</td>
                      <td className="py-3 text-right"><button className={`${btnSecondary} !h-8 !px-3 ml-auto`} onClick={() => setSelected(o.orderId)}>Open</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </DataState>
        </div>
        <p className="mt-3 text-xs text-slate-500 flex items-center gap-2">Showing up to 100 orders per stage. <StatusPill status={stage} /></p>
      </div>

      <OrderDrawer orderId={selected} onClose={() => setSelected(null)} onChanged={() => { state.reload(); stats.reload(); }} />
    </div>
  );
};

export default Shipment;
