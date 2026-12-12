import { useState } from "react";
import { Eye, EyeOff, Trash2 } from "lucide-react";
import { api, errorMessage } from "../../api/client";
import { DataState, card, inputCls, Pagination, btnSecondary, Stars } from "../../components/ui";
import { useApi } from "../../hooks/useApi";
import { formatDate } from "../../lib/format";
import { confirmAction, notifyError, notifySuccess } from "../../lib/notify";

const Reviews = () => {
  const [q, setQ] = useState("");
  const [hidden, setHidden] = useState("");
  const [page, setPage] = useState(1);
  const state = useApi("/admin/reviews", { q, hidden, page, limit: 10 });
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

  const remove = async (review) => {
    if (await confirmAction("Delete this review?", "This cannot be undone.", "Delete")) {
      act(() => api.delete(`/admin/reviews/${review._id}`), "Review deleted");
    }
  };

  return (
    <div className={`${card} p-5 sm:p-6`}>
      <div className="grid grid-cols-1 md:grid-cols-[1fr_auto] gap-3">
        <input className={inputCls} placeholder="Search product, customer, order or comment" aria-label="Search reviews"
          defaultValue={q} onKeyDown={(e) => { if (e.key === "Enter") { setQ(e.currentTarget.value.trim()); setPage(1); } }} />
        <select className={inputCls} aria-label="Visibility" value={hidden} onChange={(e) => { setHidden(e.target.value); setPage(1); }}>
          <option value="">All reviews</option>
          <option value="false">Visible</option>
          <option value="true">Hidden</option>
        </select>
      </div>

      <div className="mt-5 space-y-3">
        <DataState state={state} isEmpty={list && list.items.length === 0} emptyTitle="No reviews yet" emptyHint="Customers can review products after their order is delivered.">
          {list ? (
            <>
              {list.items.map((r) => (
                <div key={r._id} className={`rounded-2xl bg-slate-50 p-4 flex flex-col sm:flex-row gap-4 ${r.hidden ? "opacity-60" : ""}`}>
                  {r.productImage ? <img src={r.productImage} alt="" className="w-16 h-16 rounded-xl object-cover" /> : null}
                  <div className="min-w-0 flex-1">
                    <p className="font-extrabold line-clamp-1">{r.productTitle || `Product ${r.productId}`}</p>
                    <p className="text-sm"><Stars value={r.rating} /> <span className="text-slate-500">· {r.userName} · order #{r.orderId} · {formatDate(r.createdAt)}</span></p>
                    {r.comment ? <p className="mt-1 text-sm break-words">{r.comment}</p> : <p className="mt-1 text-sm italic text-slate-500">No comment</p>}
                    {r.hidden ? <p className="text-xs font-bold text-red-800 mt-1">Hidden</p> : null}
                  </div>
                  <div className="flex sm:flex-col gap-2">
                    <button className={`${btnSecondary} !h-9`} onClick={() => act(() => api.patch(`/admin/reviews/${r._id}`, { hidden: !r.hidden }), r.hidden ? "Review visible" : "Review hidden")}>
                      {r.hidden ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />} {r.hidden ? "Show" : "Hide"}
                    </button>
                    <button className={`${btnSecondary} !h-9`} onClick={() => remove(r)}><Trash2 className="w-4 h-4" /> Delete</button>
                  </div>
                </div>
              ))}
              <Pagination page={list.page} pages={list.pages} total={list.total} onChange={setPage} />
            </>
          ) : null}
        </DataState>
      </div>
    </div>
  );
};

export default Reviews;
