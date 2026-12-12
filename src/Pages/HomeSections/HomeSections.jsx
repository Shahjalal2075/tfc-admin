import { useState } from "react";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { api, errorMessage } from "../../api/client";
import { btnDanger, btnPrimary, btnSecondary, card, DataState, Field, inputCls, PageHeader } from "../../components/ui";
import { useApi } from "../../hooks/useApi";
import { notifyError, notifySuccess } from "../../lib/notify";

const SORTS = [
  ["sales", "Most sold"],
  ["default", "Best match"],
  ["price_up", "Price: low to high"],
  ["price_down", "Price: high to low"],
];

const toDraft = (s) => ({ ...s, keywordsText: s.keywords.join("\n") });
const blank = () => ({ key: `section${Date.now().toString(36).slice(-4)}`, title: "New section", enabled: true, rotate: false, sort: "sales", freeShipping: false, priceStart: "", keywordsText: "" });

function Editor({ initial, onSaved }) {
  const [sections, setSections] = useState(() => initial.map(toDraft));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const change = (i, patch) => setSections((list) => list.map((s, idx) => (idx === i ? { ...s, ...patch } : s)));

  const save = async () => {
    setBusy(true);
    setError("");
    try {
      const payload = sections.map(({ keywordsText, ...s }) => ({ ...s, keywords: keywordsText.split("\n").map((k) => k.trim()).filter(Boolean) })); 
      const { data } = await api.put("/admin/settings/home", { sections: payload });
      notifySuccess("Home sections saved");
      onSaved(data.sections);
    } catch (err) {
      const first = Object.values(err.response?.data?.errors || {})[0];
      setError(first || errorMessage(err));
      notifyError(first || errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-600">
        Each section on the home page shows 1688 products found with its keywords (English). If a section has no keywords it is hidden.
        A <b>rotating</b> section uses one keyword per day.
      </p>

      {sections.map((s, i) => (
        <section key={s.key} className={`${card} p-5`}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-slate-700">
              <input type="checkbox" checked={s.enabled} onChange={(e) => change(i, { enabled: e.target.checked })} className="h-4 w-4 accent-orange-600" /> Show on home page
            </label>
            <button className={`${btnDanger} !h-8 !px-3`} onClick={() => setSections((list) => list.filter((_, idx) => idx !== i))}><Trash2 className="h-4 w-4" /> Remove</button>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
            <Field label="Title"><input className={inputCls} value={s.title} maxLength={40} onChange={(e) => change(i, { title: e.target.value })} /></Field>
            <Field label="Sort by">
              <select className={inputCls} value={s.sort} onChange={(e) => change(i, { sort: e.target.value })}>
                {SORTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </Field>
            <Field label="Minimum 1688 price (CNY, optional)">
              <input className={inputCls} inputMode="decimal" value={s.priceStart} onChange={(e) => change(i, { priceStart: e.target.value.replace(/[^\d.]/g, "") })} placeholder="e.g. 3" />
            </Field>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-[1fr_auto]">
            <Field label="Keywords (one per line)">
              <textarea className="min-h-28 w-full rounded-lg border border-slate-300 p-3 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20" value={s.keywordsText} onChange={(e) => change(i, { keywordsText: e.target.value })} placeholder={"watch\nbag\nsunglasses"} />
            </Field>
            <div className="space-y-3 text-sm text-slate-700">
              <label className="flex cursor-pointer items-center gap-2"><input type="checkbox" checked={s.rotate} onChange={(e) => change(i, { rotate: e.target.checked })} className="h-4 w-4 accent-orange-600" /> Rotate keyword daily</label>
              <label className="flex cursor-pointer items-center gap-2"><input type="checkbox" checked={s.freeShipping} onChange={(e) => change(i, { freeShipping: e.target.checked })} className="h-4 w-4 accent-orange-600" /> Free shipping in China only</label>
            </div>
          </div>
        </section>
      ))}

      {error ? <p role="alert" className="text-sm font-semibold text-red-700">{error}</p> : null}
      <div className="flex flex-wrap justify-between gap-3">
        <button className={btnSecondary} disabled={sections.length >= 8} onClick={() => setSections((list) => [...list, blank()])}><Plus className="h-4 w-4" /> Add section</button>
        <button className={btnPrimary} onClick={save} disabled={busy}>{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Save home sections</button>
      </div>
    </div>
  );
}

const HomeSections = () => {
  const state = useApi("/admin/settings");
  const [saved, setSaved] = useState(null); // the newest sections after the admin pressed Save
  const sections = saved || state.data?.home.sections;

  return (
    <>
      <PageHeader title="Home Sections" subtitle="Choose what the home page deal sections show." />
      <DataState state={state}>{sections ? <Editor initial={sections} onSaved={setSaved} /> : null}</DataState>
    </>
  );
};

export default HomeSections;
