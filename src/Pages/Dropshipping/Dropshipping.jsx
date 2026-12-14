import { useState } from "react";
import { api, errorMessage } from "../../api/client";
import { card, DataState, inputCls, Pagination, Tabs } from "../../components/ui";
import { useApi } from "../../hooks/useApi";
import { formatDate } from "../../lib/format";
import { notifyError, notifySuccess } from "../../lib/notify";

const STATUSES = [["new", "New"], ["contacted", "Contacted"], ["approved", "Approved"], ["rejected", "Rejected"]];

export default function Dropshipping() {
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const state = useApi("/admin/dropship", { status, page });
  const list = state.data;

  const change = async (item, next) => {
    try {
      await api.patch(`/admin/dropship/${item._id}`, { status: next });
      notifySuccess("Status saved");
      state.reload();
    } catch (err) {
      notifyError(errorMessage(err));
    }
  };

  const tabs = [{ value: "", label: "All" }, ...STATUSES.map(([value, label]) => ({ value, label, count: list?.counts?.[value] }))];

  return (
    <div className={`${card} p-5 sm:p-6`}>
      <Tabs value={status} items={tabs} onChange={(v) => { setStatus(v); setPage(1); }} />
      <div className="mt-5 space-y-3">
        <DataState state={state} isEmpty={list && list.items.length === 0} emptyTitle="No applications" emptyHint="Dropshipping applications from the website show up here.">
          {list ? (
            <>
              {list.items.map((a) => (
                <div key={a._id} className="flex flex-col gap-3 rounded-2xl bg-slate-50 p-4 sm:flex-row">
                  <div className="min-w-0 flex-1 text-sm break-words">
                    <p className="font-extrabold">{a.name} · <a className="text-orange-700" href={`tel:${a.phone}`}>{a.phone}</a></p>
                    <p className="text-slate-500">{formatDate(a.createdAt)}{a.productId ? ` · product ${a.productId}` : ""}</p>
                    {a.page ? <p>Page: {a.page}</p> : null}
                    {a.note ? <p>{a.note}</p> : null}
                  </div>
                  <select aria-label={`Status of ${a.name}`} className={`${inputCls} sm:!w-40`} value={a.status} onChange={(e) => change(a, e.target.value)}>
                    {STATUSES.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                  </select>
                </div>
              ))}
              <Pagination page={list.page} pages={list.pages} total={list.total} onChange={setPage} />
            </>
          ) : null}
        </DataState>
      </div>
    </div>
  );
}
