import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Loader2, X } from "lucide-react";
import { orderTone, paymentLabel, paymentTone, statusLabel } from "../lib/format";

// ---------------------------------------------------------------- style tokens
export const card = "rounded-2xl border border-slate-200 bg-white shadow-sm";
const btnBase =
  "inline-flex h-10 items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500 disabled:cursor-not-allowed disabled:opacity-50";
export const btnPrimary = `${btnBase} bg-orange-600 text-white shadow-sm hover:bg-orange-700`;
export const btnSecondary = `${btnBase} border border-slate-300 bg-white text-slate-700 hover:bg-slate-50`;
export const btnDanger = `${btnBase} border border-red-200 bg-white text-red-700 hover:bg-red-50`;
export const btnSuccess = `${btnBase} bg-green-600 text-white shadow-sm hover:bg-green-700`;
export const inputCls =
  "h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20";
export const labelCls = "text-xs font-semibold uppercase tracking-wide text-slate-500";
export const thCls = "px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500";
export const tdCls = "px-4 py-3 text-sm text-slate-700";

// ------------------------------------------------------------------ feedback
export const Spinner = ({ label = "Loading..." }) => (
  <div className="flex items-center justify-center gap-3 py-16 text-slate-500" role="status">
    <Loader2 className="h-5 w-5 animate-spin" /> <span className="text-sm font-medium">{label}</span>
  </div>
);

export const EmptyState = ({ title = "Nothing here yet", hint }) => (
  <div className="py-14 text-center">
    <p className="font-semibold text-slate-800">{title}</p>
    {hint ? <p className="mt-1 text-sm text-slate-500">{hint}</p> : null}
  </div>
);

export const ErrorState = ({ message, onRetry }) => (
  <div className="py-14 text-center" role="alert">
    <p className="font-semibold text-red-700">{message || "Could not load data"}</p>
    {onRetry ? (
      <button onClick={onRetry} className={`${btnSecondary} mx-auto mt-4`}>
        Try again
      </button>
    ) : null}
  </div>
);

/** Shows spinner / error / empty / children for a useApi() result. */
export const DataState = ({ state, isEmpty, emptyTitle, emptyHint, children }) => {
  if (state.loading) return <Spinner />;
  if (state.error) return <ErrorState message={state.error} onRetry={state.reload} />;
  if (isEmpty) return <EmptyState title={emptyTitle} hint={emptyHint} />;
  return children;
};

// -------------------------------------------------------------------- badges
const Pill = ({ tone, children }) => (
  <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${tone.pill}`}>
    <span className={`h-1.5 w-1.5 rounded-full ${tone.dot}`} aria-hidden="true" />
    {children}
  </span>
);

export const StatusPill = ({ status, label }) => <Pill tone={orderTone(status)}>{label || statusLabel(status)}</Pill>;
export const PaymentPill = ({ status, label }) => <Pill tone={paymentTone(status)}>{label || paymentLabel(status)}</Pill>;

export const TypeBadge = ({ type }) =>
  type === "direct" ? (
    <span className="inline-flex items-center rounded-md bg-violet-50 px-2 py-0.5 text-[11px] font-semibold text-violet-700 ring-1 ring-inset ring-violet-600/20">
      Direct order
    </span>
  ) : null;

// ---------------------------------------------------------------- navigation
export const Tabs = ({ value, onChange, items }) => (
  <div role="tablist" className="flex gap-1 overflow-x-auto border-b border-slate-200">
    {items.map((item) => {
      const active = item.value === value;
      return (
        <button
          key={item.label}
          role="tab"
          aria-selected={active}
          onClick={() => onChange(item.value)}
          className={`-mb-px flex shrink-0 items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition ${
            active ? "border-orange-600 text-orange-700" : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          {item.label}
          {item.count !== undefined && item.count !== null ? (
            <span className={`rounded-full px-2 py-0.5 text-xs ${active ? "bg-orange-100 text-orange-700" : "bg-slate-100 text-slate-600"}`}>
              {item.count}
            </span>
          ) : null}
        </button>
      );
    })}
  </div>
);

export const Pagination = ({ page, pages, total, onChange }) => (
  <div className="flex items-center justify-between gap-3 border-t border-slate-200 px-4 py-3 text-sm text-slate-600">
    <span>{total} total</span>
    <div className="flex items-center gap-2">
      <button className={`${btnSecondary} !h-8 !px-2`} disabled={page <= 1} onClick={() => onChange(page - 1)} aria-label="Previous page">
        <ChevronLeft className="h-4 w-4" />
      </button>
      <span className="font-medium">
        Page {page} of {pages}
      </span>
      <button className={`${btnSecondary} !h-8 !px-2`} disabled={page >= pages} onClick={() => onChange(page + 1)} aria-label="Next page">
        <ChevronRight className="h-4 w-4" />
      </button>
    </div>
  </div>
);

export const PageHeader = ({ title, subtitle, actions }) => (
  <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
    <div>
      <h1 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h1>
      {subtitle ? <p className="mt-1 text-sm text-slate-500">{subtitle}</p> : null}
    </div>
    {actions}
  </div>
);

export const StatCard = ({ label, value, hint, icon: Icon, tone = "slate", to }) => {
  const tints = {
    slate: "bg-slate-100 text-slate-600",
    amber: "bg-amber-100 text-amber-700",
    green: "bg-green-100 text-green-700",
    violet: "bg-violet-100 text-violet-700",
    blue: "bg-blue-100 text-blue-700",
    orange: "bg-orange-100 text-orange-700",
  };
  const body = (
    <div className={`${card} h-full p-5 transition ${to ? "hover:border-slate-300 hover:shadow-md" : ""}`}>
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-slate-500">{label}</p>
        {Icon ? (
          <span className={`flex h-9 w-9 items-center justify-center rounded-lg ${tints[tone]}`}>
            <Icon className="h-5 w-5" aria-hidden="true" />
          </span>
        ) : null}
      </div>
      <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900">{value}</p>
      {hint ? <p className="mt-1 text-xs text-slate-500">{hint}</p> : null}
    </div>
  );
  return to ? <Link to={to}>{body}</Link> : body;
};

// ------------------------------------------------------------------- overlays
// Rendered in <body> so a transformed parent can never trap `fixed` children.
const Overlay = ({ open, onClose, children, align }) =>
  createPortal(
    <AnimatePresence>
      {open ? (
        <motion.div
          className={`fixed inset-0 z-50 flex bg-slate-900/50 ${align === "right" ? "justify-end" : "items-start justify-center overflow-y-auto p-3 sm:p-6"}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(e) => e.target === e.currentTarget && onClose()}
        >
          {children}
        </motion.div>
      ) : null}
    </AnimatePresence>,
    document.body
  );

const CloseButton = ({ onClick }) => (
  <button onClick={onClick} className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100" aria-label="Close">
    <X className="h-5 w-5" />
  </button>
);

export const Modal = ({ open, onClose, title, children, wide }) => (
  <Overlay open={open} onClose={onClose}>
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      initial={{ y: 16, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: 16, opacity: 0 }}
      className={`my-4 w-full ${wide ? "max-w-4xl" : "max-w-xl"} rounded-2xl bg-white shadow-2xl`}
    >
      <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
        <h2 className="text-lg font-bold text-slate-900">{title}</h2>
        <CloseButton onClick={onClose} />
      </div>
      <div className="p-5">{children}</div>
    </motion.div>
  </Overlay>
);

/** Slide-over panel from the right, used for order details. */
export const Drawer = ({ open, onClose, title, subtitle, children }) => (
  <Overlay open={open} onClose={onClose} align="right">
    <motion.aside
      role="dialog"
      aria-modal="true"
      aria-label={title}
      initial={{ x: 48, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: 48, opacity: 0 }}
      transition={{ type: "tween", duration: 0.2 }}
      className="flex h-full w-full max-w-2xl flex-col bg-slate-50 shadow-2xl"
    >
      <div className="flex items-start justify-between gap-3 border-b border-slate-200 bg-white px-5 py-4">
        <div className="min-w-0">
          <h2 className="truncate text-lg font-bold text-slate-900">{title}</h2>
          {subtitle ? <div className="mt-1">{subtitle}</div> : null}
        </div>
        <CloseButton onClick={onClose} />
      </div>
      <div className="flex-1 space-y-4 overflow-y-auto p-5">{children}</div>
    </motion.aside>
  </Overlay>
);

export const Field = ({ label, children }) => (
  <label className="block">
    <span className={labelCls}>{label}</span>
    <div className="mt-1">{children}</div>
  </label>
);

export const Section = ({ title, children, action }) => (
  <section className={`${card} p-4`}>
    {title ? (
      <div className="mb-3 flex items-center justify-between gap-3">
        <h3 className="text-sm font-bold text-slate-900">{title}</h3>
        {action}
      </div>
    ) : null}
    {children}
  </section>
);

export const Stars = ({ value }) => (
  <span aria-label={`${value} out of 5`} className="text-amber-500 tracking-tight">
    {"★".repeat(value)}
    <span className="text-slate-300">{"★".repeat(5 - value)}</span>
  </span>
);
