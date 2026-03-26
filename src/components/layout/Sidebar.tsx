import {
    Briefcase,
    Building2,
    Clock3,
    FileText,
    LayoutDashboard,
    Users,
    X,
    LogOut,
} from "lucide-react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";

type SidebarProps = {
    isOpen: boolean;
    onClose: () => void;
};

const navItems = [
    { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
    { name: "Employees", path: "/employees", icon: Users },
    { name: "Departments", path: "/departments", icon: Building2 },
    { name: "Positions", path: "/positions", icon: Briefcase },
    { name: "Attendances", path: "/attendances", icon: Clock3 },
    { name: "Work Permits", path: "/work-permits", icon: FileText },
];

const Sidebar = ({ isOpen, onClose }: SidebarProps) => {
    const { logout } = useAuth();

    return (
        <>
            {isOpen && (
                <div
                    className="fixed inset-0 z-40 bg-black/40"
                    onClick={onClose}
                />
            )}

            <aside
                className={`fixed left-0 top-0 z-50 flex h-screen w-[320px] flex-col border-r border-slate-200 bg-white transition-transform duration-300 ${isOpen ? "translate-x-0" : "-translate-x-full"
                    }`}
            >
                <div className="flex items-center justify-between border-b border-slate-200 px-6 py-8">
                    <div className="flex items-center gap-4">
                        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-xl font-bold text-white shadow-md">
                            IP
                        </div>

                        <div>
                            <h2 className="text-2xl font-bold text-slate-900">
                                Intranet Portal
                            </h2>
                            <p className="text-sm text-slate-500">
                                Management System
                            </p>
                        </div>
                    </div>

                    <button
                        onClick={onClose}
                        className="rounded-xl p-2 text-slate-500 hover:bg-slate-100"
                    >
                        <X size={20} />
                    </button>
                </div>

                <nav className="flex-1 space-y-2 px-4 py-6">
                    {navItems.map((item) => {
                        const Icon = item.icon;

                        return (
                            <NavLink
                                key={item.path}
                                to={item.path}
                                onClick={onClose}
                                className={({ isActive }) =>
                                    `flex items-center gap-4 rounded-2xl px-5 py-4 text-lg font-medium transition ${isActive
                                        ? "bg-blue-600 text-white shadow-sm"
                                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                                    }`
                                }
                            >
                                <Icon size={22} />
                                <span>{item.name}</span>
                            </NavLink>
                        );
                    })}
                </nav>

                <div className="border-t border-slate-200 p-4">
                    <button
                        onClick={logout}
                        className="flex w-full items-center justify-center gap-3 rounded-2xl bg-slate-950 px-4 py-4 text-lg font-semibold text-white transition hover:bg-slate-800"
                    >
                        <LogOut size={20} />
                        Logout
                    </button>
                </div>
            </aside>
        </>
    );
};

export default Sidebar;