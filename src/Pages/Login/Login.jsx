import { useEffect, useRef, useState, useContext } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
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
    Bell,
    Search,
    ArrowUpRight,
} from "lucide-react";
import { AuthContext } from "../../Providers/AuthProvider";

/* -------------------- Styles -------------------- */
const glass =
    "rounded-3xl border border-white/40 bg-white/30 backdrop-blur-xl shadow-[0_20px_60px_rgba(0,0,0,0.12)]";

const navBase =
    "flex items-center gap-3 px-4 py-3 rounded-2xl border transition-all";
const navActive =
    "bg-white/50 border-white/60 shadow-lg font-bold";
const navIdle =
    "bg-white/20 border-white/30 hover:bg-white/35";

/* -------------------- Component -------------------- */
const Login = () => {
    const { signOutUser } = useContext(AuthContext);
    const navigate = useNavigate();
    const [mobileOpen, setMobileOpen] = useState(false);

    const sidebarRef = useRef(null);
    const cardsRef = useRef(null);

    /* -------------------- GSAP Animations -------------------- */
    useEffect(() => {
        gsap.fromTo(
            sidebarRef.current,
            { x: -40, opacity: 0 },
            { x: 0, opacity: 1, duration: 0.9, ease: "power3.out" }
        );

        gsap.fromTo(
            cardsRef.current.children,
            { y: 20, opacity: 0 },
            { y: 0, opacity: 1, stagger: 0.08, duration: 0.7 }
        );
    }, []);

    const handleLogout = async () => {
        await signOutUser();
        navigate("/login");
    };

    return (
        <div className="bg-gradient-to-r from-[#d0d1e7] to-[#c9cbf0] min-h-[100vh] overflow-x-hidden">
            <div className="container mx-auto">
                <div className="mt-6 grid grid-cols-12 gap-6 pb-10">

                    {/* ---------------- Sidebar ---------------- */}
                    <aside
                        ref={sidebarRef}
                        className="hidden lg:block col-span-3 xl:col-span-2"
                    >
                        <div className={`${glass} h-[calc(100vh-140px)] sticky top-6 p-5`}>
                            <h2 className="text-xl font-extrabold text-gray-900">
                                Take From China
                            </h2>
                            <p className="text-xs text-gray-700/70 mb-6">
                                Admin Dashboard
                            </p>

                            <nav className="space-y-2">
                                <NavLink
                                    to="/"
                                    end
                                    className={({ isActive }) =>
                                        `${navBase} ${isActive ? navActive : navIdle}`
                                    }
                                >
                                    <LayoutDashboard size={18} /> Overview
                                </NavLink>

                                <NavLink to="/customers" className={({ isActive }) =>
                                    `${navBase} ${isActive ? navActive : navIdle}`
                                }>
                                    <Users size={18} /> Cutomers
                                </NavLink>

                                <NavLink to="/orders" className={({ isActive }) =>
                                    `${navBase} ${isActive ? navActive : navIdle}`
                                }>
                                    <ShoppingBag size={18} /> Orders
                                </NavLink>

                                <NavLink to="/shipment" className={({ isActive }) =>
                                    `${navBase} ${isActive ? navActive : navIdle}`
                                }>
                                    <Truck size={18} /> Shipment
                                </NavLink>

                                <NavLink to="/payment" className={({ isActive }) =>
                                    `${navBase} ${isActive ? navActive : navIdle}`
                                }>
                                    <CreditCard size={18} /> Payment
                                </NavLink>

                                <NavLink to="/invoice" className={({ isActive }) =>
                                    `${navBase} ${isActive ? navActive : navIdle}`
                                }>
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
                    </aside>

                    {/* ---------------- Main ---------------- */}
                    <main className="col-span-12 lg:col-span-9 xl:col-span-10 space-y-6">

                        {/* Top Bar */}
                        <div className={`${glass} px-5 py-4 flex items-center gap-3`}>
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
                                    Overview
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

                        {/* KPI Cards */}
                        <div
                            ref={cardsRef}
                            className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5"
                        >
                            {[
                                { title: "Total Orders", value: "1,284" },
                                { title: "In Shipment", value: "86" },
                                { title: "Pending Payment", value: "৳3,42,500" },
                                { title: "Customers", value: "214" },
                            ].map((k) => (
                                <motion.div
                                    whileHover={{ y: -6 }}
                                    key={k.title}
                                    className={`${glass} p-5`}
                                >
                                    <p className="text-sm text-gray-700">{k.title}</p>
                                    <h3 className="mt-2 text-3xl font-extrabold">
                                        {k.value}
                                    </h3>
                                </motion.div>
                            ))}
                        </div>

                        {/* Recent Activity */}
                        <div className={`${glass} p-6`}>
                            <h3 className="text-lg font-extrabold mb-4">
                                Recent Activity
                            </h3>

                            <div className="space-y-3">
                                {[
                                    "Order #TFC-221 created",
                                    "Payment received",
                                    "Shipment dispatched",
                                ].map((t) => (
                                    <div
                                        key={t}
                                        className="flex items-center justify-between p-4 rounded-2xl bg-white/25 hover:bg-white/40 transition"
                                    >
                                        <span className="font-medium">{t}</span>
                                        <ArrowUpRight size={18} />
                                    </div>
                                ))}
                            </div>
                        </div>
                    </main>
                </div>
            </div>
        </div>
    );
};

export default Login;
