import { Outlet, useLocation } from "react-router-dom";
import { useEffect, useMemo, useRef, useState, useContext } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { gsap } from "gsap";
import {
  LayoutDashboard,
  Users,
  ShoppingBag,
  Truck,
  CreditCard,
  FileText,
  LogOut,
  Menu,
  X,
  Bell,
  Search,
} from "lucide-react";
import { AuthContext } from "../Providers/AuthProvider";

const glass =
  "rounded-3xl border border-white/40 bg-white/30 backdrop-blur-xl shadow-[0_20px_60px_rgba(0,0,0,0.12)]";

const navBase =
  "flex items-center gap-3 px-4 py-3 rounded-2xl border transition-all";
const navActive = "bg-white/50 border-white/60 shadow-lg font-bold";
const navIdle = "bg-white/20 border-white/30 hover:bg-white/35";

export default function DashboardLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { signOutUser } = useContext(AuthContext) || {};

  const [mobileOpen, setMobileOpen] = useState(false);

  const sidebarRef = useRef(null);
  const headerRef = useRef(null);

  const pageTitle = useMemo(() => {
    const map = {
      "/": "Overview",
      "/customers": "Customers",
      "/orders": "Orders",
      "/shipment": "Shipment",
      "/payment": "Payment",
      "/invoice": "Invoice Generator",
    };
    return map[location.pathname] || "Dashboard";
  }, [location.pathname]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        sidebarRef.current,
        { x: -40, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.9, ease: "power3.out" }
      );
      gsap.fromTo(
        headerRef.current,
        { y: -12, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.7, ease: "power3.out", delay: 0.05 }
      );
    });
    return () => ctx.revert();
  }, [location.pathname]);

  const handleLogout = async () => {
    try {
      if (signOutUser) await signOutUser();
    } finally {
      navigate("/login");
    }
  };

  const navItemClass = ({ isActive }) =>
    `${navBase} ${isActive ? navActive : navIdle}`;

  const SidebarContent = (
    <div className={`${glass} h-full p-3`}>
      <h2 className="text-xl font-extrabold text-gray-900">Take From China</h2>
      <p className="text-xs text-gray-700/70 mb-6">Admin Dashboard</p>

      <nav className="space-y-2">
        <NavLink to="/" end className={navItemClass} onClick={() => setMobileOpen(false)}>
          <LayoutDashboard size={18} /> Overview
        </NavLink>

        <NavLink to="/customers" className={navItemClass} onClick={() => setMobileOpen(false)}>
          <Users size={18} /> Cutomers
        </NavLink>

        <NavLink to="/orders" className={navItemClass} onClick={() => setMobileOpen(false)}>
          <ShoppingBag size={18} /> Orders
        </NavLink>

        <NavLink to="/shipment" className={navItemClass} onClick={() => setMobileOpen(false)}>
          <Truck size={18} /> Shipment
        </NavLink>

        <NavLink to="/payment" className={navItemClass} onClick={() => setMobileOpen(false)}>
          <CreditCard size={18} /> Payment
        </NavLink>

        <NavLink to="/invoice" className={navItemClass} onClick={() => setMobileOpen(false)}>
          <FileText size={18} /> Invoice Generator
        </NavLink>
      </nav>

      <button
        onClick={handleLogout}
        className="mt-8 w-full flex items-center justify-center gap-2 py-3 rounded-2xl bg-white/40 hover:bg-white/55 transition font-bold"
      >
        <LogOut size={18} /> Logout
      </button>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-r from-[#d0d1e7] to-[#c9cbf0] ">
      <div className="container mx-auto px-2 sm:px-4">
        <div className="pt-6 grid grid-cols-12 xl:grid-cols-13 2xl:grid-cols-11 gap-6 pb-10">
          {/* Desktop Sidebar */}
          <aside ref={sidebarRef} className="hidden lg:block col-span-3 xl:col-span-3 2xl:col-span-2">
            <div className="h-auto sticky top-6">{SidebarContent}</div>
          </aside>

          {/* Mobile Drawer Sidebar */}
          <AnimatePresence>
            {mobileOpen && (
              <>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="lg:hidden fixed inset-0 bg-black/30 z-40"
                  onClick={() => setMobileOpen(false)}
                />
                <motion.aside
                  initial={{ x: -320, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  exit={{ x: -320, opacity: 0 }}
                  transition={{ type: "spring", stiffness: 220, damping: 24 }}
                  className="lg:hidden fixed left-3 top-3 bottom-3 w-[85vw] max-w-[330px] z-50"
                >
                  <div className={`${glass} h-full overflow-hidden`}>
                    <div className="flex items-center justify-between p-4 border-b border-white/30 bg-white/20">
                      <p className="font-extrabold text-gray-900">Menu</p>
                      <button
                        className="w-10 h-10 rounded-2xl border border-white/40 bg-white/35 flex items-center justify-center"
                        onClick={() => setMobileOpen(false)}
                      >
                        <X className="w-5 h-5 text-gray-900/70" />
                      </button>
                    </div>
                    <div className="p-3">{SidebarContent}</div>
                  </div>
                </motion.aside>
              </>
            )}
          </AnimatePresence>

          {/* Main */}
          <main className="col-span-12 lg:col-span-9 xl:col-span-10 2xl:col-span-9 space-y-6">
            {/* Top Bar (same vibe) */}
            <div ref={headerRef} className={`${glass} px-5 py-4 flex items-center gap-3`}>
              <button
                className="lg:hidden p-2 rounded-xl bg-white/40"
                onClick={() => setMobileOpen(true)}
              >
                <Menu />
              </button>

              <div>
                <p className="text-xs uppercase tracking-widest text-gray-600">
                  Dashboard
                </p>
                <h1 className="text-xl font-extrabold text-gray-900">
                  {pageTitle}
                </h1>
              </div>

              <div className="ml-auto flex items-center gap-3">
                <div className="hidden md:flex items-center gap-2 px-4 py-2 bg-white/30 rounded-2xl">
                  <Search size={16} />
                  <input
                    placeholder="Search..."
                    className="bg-transparent outline-none text-sm"
                  />
                </div>
                <Bell />
              </div>
            </div>

            {/* Page outlet */}
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}
