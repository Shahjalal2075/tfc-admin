import { useState } from "react";
import { CheckCheck, RotateCcw, Trash2 } from "lucide-react";
import { api, errorMessage } from "../../api/client";
import { DataState, card, inputCls, Pagination, btnSecondary } from "../../components/ui";
import { useApi } from "../../hooks/useApi";
import { formatDate } from "../../lib/format";
import { confirmAction, notifyError, notifySuccess } from "../../lib/notify";

const Errors = () => {
  const [resolved, setResolved] = useState("false");
  const [source, setSource] = useState("");
  const [page, setPage] = useState(1);
  const state = useApi("/admin/errors", { resolved, source, page, limit: 10 });
  const list = state.data;

  const act = async (request, success) => {
    try {
      await request();
      notifySuccess(success);
      state.reload();
    } catch (err) {
      notifyError(errorMessage(err));
    }
  };

  const remove = async (e) => {
    if (await confirmAction("Delete this log?", "", "Delete")) act(() => api.delete(`/admin/errors/${e._id}`), "Deleted");
  };

  return (
    <div className={`${card} p-5 sm:p-6`}>
      <div className="grid grid-cols-2 gap-3 md:max-w-md">
        <select className={inputCls} aria-label="Status" value={resolved} onChange={(e) => { setResolved(e.target.value); setPage(1); }}>
          <option value="false">Open</option>
          <option value="true">Resolved</option>
          <option value="">All</option>
        </select>
        <select className={inputCls} aria-label="Source" value={source} onChange={(e) => { setSource(e.target.value); setPage(1); }}>
          <option value="">Website + server</option>
          <option value="client">Website (browser)</option>
          <option value="server">Server</option>
        </select>
      </div>
      <p className="mt-2 text-xs text-slate-500">Logs are removed automatically after 30 days.</p>

      <div className="mt-5 space-y-3">
        <DataState state={state} isEmpty={list && list.items.length === 0} emptyTitle="No errors 🎉" emptyHint="Browser and server errors will appear here.">
          {list ? (
            <>
              {list.items.map((e) => (
                <details key={e._id} className={`rounded-2xl bg-slate-50 p-4 ${e.resolved ? "opacity-60" : ""}`}>
                  <summary className="cursor-pointer list-none flex flex-wrap items-center gap-2">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-extrabold ${e.source === "server" ? "bg-red-500/20 text-red-900" : "bg-sky-500/20 text-sky-900"}`}>{e.source}</span>
                    <span className="font-bold break-all flex-1 min-w-[200px]">{e.message || "(no message)"}</span>
                    <span className="text-xs text-slate-500">{formatDate(e.createdAt)}</span>
                  </summary>
                  <div className="mt-3 space-y-2 text-sm">
                    <p className="break-all"><b>Where:</b> {e.method ? `${e.method} ` : ""}{e.url || "—"}</p>
                    {e.userCode ? <p><b>Customer:</b> {e.userCode}</p> : null}
                    {e.userAgent ? <p className="break-all text-slate-500"><b>Browser:</b> {e.userAgent}</p> : null}
                    {e.stack ? <pre className="overflow-x-auto rounded-xl bg-gray-900 text-slate-100 p-3 text-xs">{e.stack}</pre> : null}
                    {e.componentStack ? <pre className="overflow-x-auto rounded-xl bg-gray-900 text-slate-100 p-3 text-xs">{e.componentStack}</pre> : null}
                    <div className="flex gap-2 pt-1">
                      <button className={`${btnSecondary} !h-9`} onClick={() => act(() => api.patch(`/admin/errors/${e._id}`, { resolved: !e.resolved }), e.resolved ? "Reopened" : "Marked resolved")}>
                        {e.resolved ? <RotateCcw className="w-4 h-4" /> : <CheckCheck className="w-4 h-4" />} {e.resolved ? "Reopen" : "Mark resolved"}
                      </button>
                      <button className={`${btnSecondary} !h-9`} onClick={() => remove(e)}><Trash2 className="w-4 h-4" /> Delete</button>
                    </div>
                  </div>
                </details>
              ))}
              <Pagination page={list.page} pages={list.pages} total={list.total} onChange={setPage} />
            </>
          ) : null}
        </DataState>
      </div>
    </div>
  );
};

export default Errors;
