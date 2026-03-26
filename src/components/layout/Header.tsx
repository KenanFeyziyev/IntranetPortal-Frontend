import { Bell, Menu, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { getCurrentEmployee } from "../../api/employeeApi";
import type { EmployeeResponse } from "../../types/employee";

type HeaderProps = {
    onMenuClick: () => void;
};

const Header = ({ onMenuClick }: HeaderProps) => {
    const [currentUser, setCurrentUser] = useState<EmployeeResponse | null>(null);

    useEffect(() => {
        const fetchCurrentUser = async () => {
            try {
                const data = await getCurrentEmployee();
                setCurrentUser(data);
            } catch {
                setCurrentUser(null);
            }
        };

        fetchCurrentUser();
    }, []);

    const fullName = currentUser
        ? `${currentUser.firstName} ${currentUser.lastName}`
        : "User";

    const positionName = currentUser?.positionName || "Employee";
    const avatarLetter = currentUser?.firstName?.charAt(0).toUpperCase() || "U";

    return (
        <header className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-5 sm:px-6">
            <div className="flex items-center gap-3">
                <button
                    onClick={onMenuClick}
                    className="rounded-xl border border-slate-200 p-3 text-slate-600 hover:bg-slate-50"
                >
                    <Menu size={20} />
                </button>

                <div>
                    <p className="text-sm text-slate-400">Welcome back</p>
                    <h1 className="text-2xl font-bold text-slate-900">Admin Panel</h1>
                </div>
            </div>

            <div className="flex items-center gap-3 sm:gap-4">
                <div className="hidden items-center gap-2 rounded-2xl border border-slate-200 px-4 py-3 lg:flex">
                    <Search size={18} className="text-slate-400" />
                    <input
                        type="text"
                        placeholder="Search..."
                        className="w-24 bg-transparent text-sm outline-none placeholder:text-slate-400 xl:w-40"
                    />
                </div>

                <button className="rounded-2xl border border-slate-200 p-4 text-slate-500 transition hover:bg-slate-50">
                    <Bell size={20} />
                </button>

                <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-3 py-3 sm:gap-4 sm:px-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600 text-lg font-bold text-white">
                        {avatarLetter}
                    </div>

                    <div className="hidden sm:block">
                        <p className="text-lg font-semibold text-slate-900">{fullName}</p>
                        <p className="text-sm text-slate-500">{positionName}</p>
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Header;