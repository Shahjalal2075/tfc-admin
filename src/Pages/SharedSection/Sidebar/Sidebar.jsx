import { NavLink, useNavigate } from "react-router-dom";
import { useContext } from "react";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  Users,
  ShoppingBag,
  Truck,
  CreditCard,
  FileText,
  LogOut,
  ArrowUpRight,
} from "lucide-react";
import { AuthContext } from "../../../Providers/AuthProvider";

const glassCard =
  "rounded-3xl border border-white/40 bg-white/30 backdrop-blur-xl shadow-[0_20px_60px_rgba(17,24,39,0.14)]";

const baseLink =
  "border border-white/25 bg-white/18 hover:bg-white/35 hover:border-white/45";
const activeLink =
  "bg-white/48 border-white/60 shadow-[0_18px_45px_rgba(17,24,39,0.16)]";

const navItemClass = ({ isActive }) =>
  `group flex items-center gap-3 px-4 py-3 rounded-2xl transition-all duration-300 ${
    isActive ? activeLink : baseLink
  }`;

const Badge = ({ children }) => (
  <span className="ml-auto text-[11px] px-2 py-1 rounded-full border border-white/45 bg-white/35 text-gray-800/80">
    {children}
  </span>
);

export default function Sidebar({ onNavigate }) {
  const navigate = useNavigate();
  const { signOutUser } = useContext(AuthContext) || {};

  const handleLogout = async () => {
    try {
      if (signOutUser) await signOutUser();
    } finally {
      navigate("/login");
    }
  };

  const closeMobile = () => onNavigate && onNavigate();

  return (
    <div className="h-full flex flex-col p-5">
      {/* Brand Card */}
      <div className={`${glassCard} p-4 relative overflow-hidden`}>
        <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-white/35 blur-3xl" />
        <div className="absolute -bottom-28 -left-28 w-72 h-72 rounded-full bg-white/25 blur-3xl" />

        <div className="relative">
          <p className="text-xs font-bold tracking-widest text-gray-800/70 uppercase">
            Take From China
          </p>
          <h2 className="mt-1 text-xl font-extrabold text-gray-900 leading-tight">
            Admin Dashboard
          </h2>

          <div className="mt-3 h-[1px] bg-gradient-to-r from-transparent via-white/80 to-transparent" />

          <div className="mt-3 flex items-center justify-between">
            <p className="text-xs text-gray-700/70">Orders • Shipment • Payment</p>
            <div className="flex items-center gap-1 text-xs font-bold text-gray-900/75">
              Live <ArrowUpRight className="w-4 h-4" />
            </div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="mt-5 space-y-2">
        <NavLink to="/" end className={navItemClass} onClick={closeMobile}>
          <LayoutDashboard className="w-5 h-5 text-gray-900/70" />
          <span className="text-sm font-extrabold text-gray-900/80">Overview</span>
        </NavLink>

        <NavLink to="/customers" className={navItemClass} onClick={closeMobile}>
          <Users className="w-5 h-5 text-gray-900/70" />
          <span className="text-sm font-extrabold text-gray-900/80">Cutomers</span>
          <Badge>New</Badge>
        </NavLink>

        <NavLink to="/orders" className={navItemClass} onClick={closeMobile}>
          <ShoppingBag className="w-5 h-5 text-gray-900/70" />
          <span className="text-sm font-extrabold text-gray-900/80">Orders</span>
          <Badge>Hot</Badge>
        </NavLink>

        <NavLink to="/shipment" className={navItemClass} onClick={closeMobile}>
          <Truck className="w-5 h-5 text-gray-900/70" />
          <span className="text-sm font-extrabold text-gray-900/80">Shipment</span>
          <Badge>Live</Badge>
        </NavLink>

        <NavLink to="/payment" className={navItemClass} onClick={closeMobile}>
          <CreditCard className="w-5 h-5 text-gray-900/70" />
          <span className="text-sm font-extrabold text-gray-900/80">Payment</span>
        </NavLink>

        <NavLink to="/invoice" className={navItemClass} onClick={closeMobile}>
          <FileText className="w-5 h-5 text-gray-900/70" />
          <span className="text-sm font-extrabold text-gray-900/80">
            Invoice Genarator
          </span>
        </NavLink>
      </nav>

      {/* Logout */}
      <div className="mt-auto pt-5">
        <motion.button
          whileTap={{ scale: 0.98 }}
          onClick={handleLogout}
          className={`${glassCard} w-full p-4 flex items-center gap-3 justify-center text-gray-900/85 font-extrabold hover:bg-white/45 transition-all`}
        >
          <LogOut className="w-5 h-5" />
          Logout
        </motion.button>

        <p className="mt-3 text-[11px] text-center text-gray-700/60">
          © {new Date().getFullYear()} Take From China
        </p>
      </div>
    </div>
  );
}
