import { useContext, useEffect, useState } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  Bug, CreditCard, FileText, LayoutDashboard, LayoutGrid, LogOut, Menu, Search, Settings as SettingsIcon, ShoppingBag, Star, Truck, Users, X, Zap,
} from "lucide-react";
import { AuthContext } from "../Providers/AuthProvider";
import { useApi } from "../hooks/useApi";
import { ADMIN_REFRESH_EVENT } from "../lib/notify";

const NAV_GROUPS = [
  {
    title: "Sales",
    items: [
      { to: "/", label: "Overview", icon: LayoutDashboard, match: (p) => p === "/" },
      { to: "/orders", label: "Orders", icon: ShoppingBag, badge: "pendingApproval", match: (p, q) => p === "/orders" && q.get("tab") !== "direct" && q.get("tab") !== "weight" },
      { to: "/orders?tab=direct", label: "Direct Orders", icon: Zap, match: (p, q) => p === "/orders" && q.get("tab") === "direct" },
      { to: "/payment", label: "Payments", icon: CreditCard, badge: "paymentsToVerify", match: (p) => p === "/payment" },
    ],
  },
  {
    title: "Fulfilment",
    items: [
      { to: "/shipment", label: "Shipment", icon: Truck, match: (p) => p === "/shipment" },
      { to: "/invoice", label: "Invoices", icon: FileText, match: (p) => p === "/invoice" },
    ],
  },
  {
    title: "Customers",
    items: [
      { to: "/customers", label: "Customers", icon: Users, badge: "premiumRequests", match: (p) => p === "/customers" },
      { to: "/dropshipping", label: "Dropshipping", icon: Truck, badge: "dropshipNew", match: (p) => p === "/dropshipping" },
      { to: "/reviews", label: "Reviews", icon: Star, match: (p) => p === "/reviews" },
    ],
  },
  {
    title: "Shop settings",
    items: [
      { to: "/settings", label: "Pricing & Shipping", icon: SettingsIcon, match: (p) => p === "/settings" },
      { to: "/home-sections", label: "Home Sections", icon: LayoutGrid, match: (p) => p === "/home-sections" },
    ],
  },
  {
    title: "System",
    items: [{ to: "/errors", label: "Error Logs", icon: Bug, badge: "openErrors", match: (p) => p === "/errors" }],
  },
];

const TITLES = {
  "/": "Overview",
  "/orders": "Orders",
  "/payment": "Payments",
  "/shipment": "Shipment",
  "/invoice": "Invoices",
  "/customers": "Customers",
  "/reviews": "Reviews",
  "/dropshipping": "Dropshipping",
  "/errors": "Error Logs",
  "/settings": "Pricing & Shipping",
  "/home-sections": "Home Sections",
};

function SidebarContent({ counts, pathname, query, onNavigate }) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center gap-3 border-b border-slate-200 px-5">
        <img src="/images/logo.png" alt="Take From China" className="h-9 w-auto" />
        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-slate-600">Admin</span>
      </div>

      <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5" aria-label="Main">
        {NAV_GROUPS.map((group) => (
          <div key={group.title}>
            <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">{group.title}</p>
            <ul className="space-y-1">
              {group.items.map((item) => {
                const active = item.match(pathname, query);
                const count = item.badge ? counts?.[item.badge] : 0;
                return (
                  <li key={item.label}>
                    <Link
                      to={item.to}
                      onClick={onNavigate}
                      aria-current={active ? "page" : undefined}
                      className={`group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition ${
                        active ? "bg-orange-50 text-orange-700" : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                      }`}
                    >
                      <item.icon className={`h-[18px] w-[18px] ${active ? "text-orange-600" : "text-slate-400 group-hover:text-slate-600"}`} aria-hidden="true" />
                      <span className="flex-1">{item.label}</span>
                      {count > 0 ? (
                        <span className="rounded-full bg-orange-600 px-2 py-0.5 text-xs font-bold text-white" aria-label={`${count} waiting`}>
                          {count}
                        </span>
                      ) : null}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
    </div>
  );
}

const DashboardLayout = () => {
  const { user, signOutUser } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  const query = new URLSearchParams(location.search);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [version, setVersion] = useState(0);

  // Sidebar counters: refetch when the page changes or after any successful change.
  const stats = useApi("/admin/stats", { page: location.pathname, version });
  useEffect(() => {
    const refresh = () => setVersion((v) => v + 1);
    window.addEventListener(ADMIN_REFRESH_EVENT, refresh);
    return () => window.removeEventListener(ADMIN_REFRESH_EVENT, refresh);
  }, []);

  const counts = stats.data?.totals;
  const title = TITLES[location.pathname] || "Dashboard";

  const handleLogout = () => {
    signOutUser();
    navigate("/login");
  };

  const findOrder = (e) => {
    const value = e.currentTarget.value.trim();
    if (e.key === "Enter" && value) {
      navigate(`/orders?q=${encodeURIComponent(value)}`);
      e.currentTarget.value = "";
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-slate-200 bg-white lg:block">
        <SidebarContent counts={counts} pathname={location.pathname} query={query} />
      </aside>

      {/* Mobile sidebar */}
      {mobileOpen ? (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-slate-900/50" onClick={() => setMobileOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 bg-white shadow-2xl">
            <button className="absolute right-3 top-4 flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100" onClick={() => setMobileOpen(false)} aria-label="Close menu">
              <X className="h-5 w-5" />
            </button>
            <SidebarContent counts={counts} pathname={location.pathname} query={query} onNavigate={() => setMobileOpen(false)} />
          </aside>
        </div>
      ) : null}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-slate-200 bg-white/90 px-4 backdrop-blur sm:px-6">
          <button className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 lg:hidden" onClick={() => setMobileOpen(true)} aria-label="Open menu">
            <Menu className="h-5 w-5" />
          </button>
          <h2 className="text-base font-bold text-slate-900 sm:text-lg">{title}</h2>

          <div className="ml-auto flex items-center gap-3">
            <div className="relative hidden sm:block">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" aria-hidden="true" />
              <input
                aria-label="Find order by ID or phone"
                placeholder="Find order by ID or phone"
                onKeyDown={findOrder}
                className="h-10 w-72 rounded-lg border border-slate-300 bg-slate-50 pl-9 pr-3 text-sm outline-none focus:border-orange-500 focus:bg-white focus:ring-2 focus:ring-orange-500/20"
              />
            </div>

            <div className="flex items-center gap-3 border-l border-slate-200 pl-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-orange-100 text-sm font-bold text-orange-700" aria-hidden="true">
                {(user?.name || "A").slice(0, 1).toUpperCase()}
              </span>
              <div className="hidden leading-tight sm:block">
                <p className="text-sm font-semibold text-slate-900">{user?.name}</p>
                <p className="text-xs text-slate-500">{user?.email}</p>
              </div>
              <button onClick={handleLogout} className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800" aria-label="Log out" title="Log out">
                <LogOut className="h-[18px] w-[18px]" />
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
