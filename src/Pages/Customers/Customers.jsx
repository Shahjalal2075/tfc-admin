import React, { useEffect, useMemo, useState } from "react";
import Swal from "sweetalert2";
import { motion } from "framer-motion";
import {
  Search,
  RotateCcw,
  Download,
  Eye,
  Ban,
  UserRound,
  Mail,
  Phone,
  CalendarDays,
  Hash,
} from "lucide-react";

const API_BASE = "https://tfc-server.vercel.app"; // ✅ এখানে তোমার server url বসাও
// Example: const API_BASE = "https://takefromchina-server.vercel.app";

const glass =
  "rounded-3xl border border-white/40 bg-white/30 backdrop-blur-xl shadow-[0_20px_60px_rgba(0,0,0,0.12)]";

const softBtn =
  "h-11 px-4 rounded-2xl border border-white/40 bg-white/35 hover:bg-white/55 transition font-extrabold text-gray-900/85 flex items-center gap-2";

const inputCls =
  "w-full h-11 px-4 rounded-2xl border border-white/40 bg-white/25 outline-none focus:bg-white/40 transition placeholder:text-gray-700/50";

const formatCreationDate = (c) => {
  // Prefer joined (e.g. "November 2025"), else otpSetTime, else N/A
  if (c?.joined) return c.joined;
  if (c?.otpSetTime) return c.otpSetTime;
  return "N/A";
};

const safeText = (v) => (v === null || v === undefined || v === "" ? "—" : String(v));

function downloadCSV(filename, rows) {
  const esc = (value) => {
    const str = String(value ?? "");
    // CSV escape
    if (/[",\n]/.test(str)) return `"${str.replace(/"/g, '""')}"`;
    return str;
  };

  const csv = rows.map((r) => r.map(esc).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

const IconAction = ({ label, onClick, icon: Icon, tone = "default" }) => {
  const toneCls =
    tone === "danger"
      ? "hover:bg-red-500/15 hover:border-red-500/30"
      : "hover:bg-white/35 hover:border-white/60";

  return (
    <button
      onClick={onClick}
      className={`group relative w-10 h-10 rounded-2xl border border-white/35 bg-white/20 transition flex items-center justify-center ${toneCls}`}
      aria-label={label}
      type="button"
    >
      <Icon className="w-5 h-5 text-gray-900/70" />

      {/* Tooltip */}
      <span className="pointer-events-none absolute -top-10 left-1/2 -translate-x-1/2 whitespace-nowrap text-[11px] font-extrabold text-gray-900/85 px-3 py-1 rounded-full border border-white/45 bg-white/60 opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition">
        {label}
      </span>
    </button>
  );
};

const SkeletonRow = () => (
  <tr className="animate-pulse">
    {Array.from({ length: 6 }).map((_, i) => (
      <td key={i} className="py-4 px-4">
        <div className="h-4 w-full rounded bg-white/35" />
      </td>
    ))}
  </tr>
);

export default function Customers() {
  const [loading, setLoading] = useState(true);
  const [customers, setCustomers] = useState([]);

  const [query, setQuery] = useState("");
  const [appliedQuery, setAppliedQuery] = useState("");

  // Fetch customers
  useEffect(() => {
    let ignore = false;

    const run = async () => {
      try {
        setLoading(true);

        // ✅ Endpoint তুমি তোমার backend অনুযায়ী set করো
        // Example: GET /customers or /users?role=user
        const res = await fetch(`${API_BASE}/user-list`);
        if (!res.ok) throw new Error("Failed to load customers");
        const data = await res.json();

        if (!ignore) {
          // data can be array or {data:[]}
          const list = Array.isArray(data) ? data : data?.data || [];
          setCustomers(list);
        }
      } catch (e) {
        if (!ignore) {
          console.error(e);
          Swal.fire({
            icon: "error",
            title: "Failed to load customers",
            text: "API check করুন (API_BASE + endpoint).",
          });
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    run();
    return () => {
      ignore = true;
    };
  }, []);

  // Search (client-side) after pressing Search button
  const filtered = useMemo(() => {
    const q = appliedQuery.trim().toLowerCase();
    if (!q) return customers;

    return customers.filter((c) => {
      const hay = [
        c?.userCode,
        c?.name,
        c?.email,
        c?.phone,
        c?.joined,
        c?.otpSetTime,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return hay.includes(q);
    });
  }, [customers, appliedQuery]);

  const handleSearch = () => {
    setAppliedQuery(query);
  };

  const handleReset = () => {
    setQuery("");
    setAppliedQuery("");
  };

  const handleExport = () => {
    const rows = [
      ["UserCode", "Creation Date", "Name", "Email", "Phone"],
      ...filtered.map((c) => [
        safeText(c?.userCode),
        safeText(formatCreationDate(c)),
        safeText(c?.name),
        safeText(c?.email),
        safeText(c?.phone),
      ]),
    ];
    downloadCSV(`customers_${new Date().toISOString().slice(0, 10)}.csv`, rows);
  };

  const onViewOrders = (c) => {
    // ✅ পরে তুমি বললে route করে দিব (e.g. /orders?userCode=xxxx)
    Swal.fire({
      icon: "info",
      title: "View Orders",
      text: `Customer: ${c?.name || "Unknown"} (UserCode: ${c?.userCode || "N/A"})`,
      confirmButtonText: "OK",
    });
  };

  const onBanOrder = async (c) => {
    // ✅ তুমি যেটা বুঝাতে চাও "ban order" (customer ban?)—এখন placeholder confirmation
    const r = await Swal.fire({
      icon: "warning",
      title: "Ban Order?",
      text: `Are you sure you want to ban orders for ${c?.name || "this customer"}?`,
      showCancelButton: true,
      confirmButtonText: "Yes, Ban",
      cancelButtonText: "Cancel",
    });

    if (!r.isConfirmed) return;

    // ✅ Backend endpoint থাকলে এখানে call বসাবো
    Swal.fire({
      icon: "success",
      title: "Done",
      text: "Order ban action queued (connect API endpoint).",
    });
  };

  return (
    <div className="space-y-6">
      {/* Header + Controls */}
      <div className={`${glass} p-5`}>
        <div className="">
          

          <div className="md:ml-auto flex flex-col sm:flex-row gap-3 w-full md:w-auto">
            <div className="flex-1 sm:w-[320px]">
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by name, email, phone, Usercode..."
                className={inputCls}
              />
            </div>

            <button onClick={handleSearch} className={softBtn} type="button">
              <Search className="w-5 h-5" />
              Search
            </button>

            <button onClick={handleReset} className={softBtn} type="button">
              <RotateCcw className="w-5 h-5" />
              Reset
            </button>

            <button onClick={handleExport} className={softBtn} type="button">
              <Download className="w-5 h-5" />
              Export CSV
            </button>
          </div>
        </div>

        
      </div>

      {/* Table */}
      <div className={`${glass} overflow-hidden`}>
        <div className="w-full">
          <table className="w-full">
            <thead className="bg-white/25 border-b border-white/35">
              <tr className="text-left text-xs uppercase tracking-widest text-gray-700/80">
                <th className="py-4 px-4">
                  <div className="flex items-center gap-2">
                    <Hash className="w-4 h-4" />
                    ID
                  </div>
                </th>
                <th className="py-4 px-4">
                  <div className="flex items-center gap-2">
                    <CalendarDays className="w-4 h-4" />
                    Creation Date
                  </div>
                </th>
                <th className="py-4 px-4">
                  <div className="flex items-center gap-2">
                    <UserRound className="w-4 h-4" />
                    Name
                  </div>
                </th>
                <th className="py-4 px-4">
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4" />
                    Email
                  </div>
                </th>
                <th className="py-4 px-4">
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4" />
                    Phone
                  </div>
                </th>
                <th className="py-4 px-4">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-white/20">
              {loading ? (
                <>
                  <SkeletonRow />
                  <SkeletonRow />
                  <SkeletonRow />
                  <SkeletonRow />
                </>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan="6" className="py-10 text-center text-gray-800/70 font-semibold">
                    No customers found.
                  </td>
                </tr>
              ) : (
                filtered.map((c, idx) => (
                  <tr
                    key={c?._id || c?.userCode || idx}
                    className="hover:bg-white/20 transition"
                  >
                    <td className="py-4 px-4 font-extrabold text-gray-900/80">
                      {safeText(c?.userCode)}
                    </td>
                    <td className="py-4 px-4 text-gray-900/75 font-semibold">
                      {formatCreationDate(c)}
                    </td>
                    <td className="py-4 px-4 text-gray-900/85 font-semibold capitalize">
                      {safeText(c?.name)}
                    </td>
                    <td className="py-4 px-4 text-gray-900/75">
                      {safeText(c?.email)}
                    </td>
                    <td className="py-4 px-4 text-gray-900/75">
                      {safeText(c?.phone)}
                    </td>

                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2">
                        <IconAction
                          label="View Orders"
                          icon={Eye}
                          onClick={() => onViewOrders(c)}
                        />
                        <IconAction
                          label="Ban Order"
                          icon={Ban}
                          tone="danger"
                          onClick={() => onBanOrder(c)}
                        />
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
