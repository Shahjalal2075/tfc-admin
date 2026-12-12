export const money = (value) =>
  `৳${(Number(value) || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export const formatDate = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString("en-GB", {
    timeZone: "Asia/Dhaka",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

// Every order starts as Pending. Approving it makes it "Order Placed".
export const ORDER_STATUSES = [
  "Pending",
  "Order Placed",
  "Purchased",
  "In China Warehouse",
  "Shipped to Bangladesh",
  "Arrived in Bangladesh",
  "Out for Delivery",
  "Delivered",
  "Cancelled",
];
export const SHIPMENT_STAGES = ORDER_STATUSES.slice(1, 7);

// Orders created before the approval step used "Payment Confirmed" for "Order Placed".
export const normalizeStatus = (status) => (status === "Payment Confirmed" ? "Order Placed" : status || "Pending");
export const statusLabel = (status) => normalizeStatus(status);

// Payment decisions the admin can make.
export const PAYMENT_LABELS = { Due: "Unpaid", Pending: "Pending", Paid: "Approved", Rejected: "Rejected" };
export const paymentLabel = (status) => PAYMENT_LABELS[status] || status || "—";

// Full class names so Tailwind can see them.
export const TONES = {
  slate: { pill: "bg-slate-100 text-slate-700 ring-slate-500/20", dot: "bg-slate-400" },
  amber: { pill: "bg-amber-50 text-amber-800 ring-amber-600/25", dot: "bg-amber-500" },
  blue: { pill: "bg-blue-50 text-blue-700 ring-blue-600/20", dot: "bg-blue-500" },
  indigo: { pill: "bg-indigo-50 text-indigo-700 ring-indigo-600/20", dot: "bg-indigo-500" },
  violet: { pill: "bg-violet-50 text-violet-700 ring-violet-600/20", dot: "bg-violet-500" },
  sky: { pill: "bg-sky-50 text-sky-700 ring-sky-600/20", dot: "bg-sky-500" },
  teal: { pill: "bg-teal-50 text-teal-700 ring-teal-600/20", dot: "bg-teal-500" },
  orange: { pill: "bg-orange-50 text-orange-700 ring-orange-600/20", dot: "bg-orange-500" },
  green: { pill: "bg-green-50 text-green-700 ring-green-600/20", dot: "bg-green-500" },
  red: { pill: "bg-red-50 text-red-700 ring-red-600/20", dot: "bg-red-500" },
};

const ORDER_TONE = {
  Pending: "amber",
  "Order Placed": "blue",
  Purchased: "indigo",
  "In China Warehouse": "violet",
  "Shipped to Bangladesh": "sky",
  "Arrived in Bangladesh": "teal",
  "Out for Delivery": "orange",
  Delivered: "green",
  Cancelled: "red",
};
const PAYMENT_TONE = { Due: "slate", Pending: "amber", Paid: "green", Rejected: "red" };

export const orderTone = (status) => TONES[ORDER_TONE[normalizeStatus(status)] || "slate"];
export const paymentTone = (status) => TONES[PAYMENT_TONE[status] || "slate"];

export const firstImage = (product) => {
  const img = product?.sku_image || product?.img || product?.image;
  return Array.isArray(img) ? img[0] : img || "";
};
