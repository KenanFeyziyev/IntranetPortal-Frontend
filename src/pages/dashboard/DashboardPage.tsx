import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    Building2,
    Briefcase,
    Users,
    Clock3,
    FileText,
    ArrowUpRight,
    CalendarDays,
    CheckCircle2,
} from "lucide-react";
import {
    getBirthdaysThisMonth,
    getCurrentEmployee,
} from "../../api/employeeApi";
import { checkInCurrentUser } from "../../api/attendanceApi";
import { getDashboardSummary } from "../../api/dashboardApi";
import { useAuth } from "../../hooks/useAuth";
import type { BirthdayResponse, EmployeeResponse } from "../../types/employee";

type DashboardSummary = {
    employeeCount: number;
    departmentCount: number;
    todayLateCount: number;
    pendingWorkPermitCount: number;
};

const DashboardPage = () => {
    const navigate = useNavigate();
    const { role } = useAuth();
    const isAdmin = role === "ROLE_ADMIN";

    const [birthdays, setBirthdays] = useState<BirthdayResponse[]>([]);
    const [birthdaysLoading, setBirthdaysLoading] = useState(true);

    const [checkInLoading, setCheckInLoading] = useState(false);
    const [checkInSuccessMessage, setCheckInSuccessMessage] = useState("");

    const [currentUser, setCurrentUser] = useState<EmployeeResponse | null>(null);

    const [summary, setSummary] = useState<DashboardSummary>({
        employeeCount: 0,
        departmentCount: 0,
        todayLateCount: 0,
        pendingWorkPermitCount: 0,
    });

    useEffect(() => {
        const fetchData = async () => {
            try {
                setBirthdaysLoading(true);

                const [birthdayData, currentUserData, summaryData] = await Promise.all([
                    getBirthdaysThisMonth(),
                    getCurrentEmployee(),
                    isAdmin ? getDashboardSummary() : Promise.resolve(null),
                ]);

                setBirthdays(birthdayData);
                setCurrentUser(currentUserData);

                if (summaryData) {
                    setSummary(summaryData);
                }
            } catch {
                setBirthdays([]);
                setCurrentUser(null);
            } finally {
                setBirthdaysLoading(false);
            }
        };

        fetchData();
    }, [isAdmin]);

    const handleCheckIn = async () => {
        try {
            setCheckInLoading(true);
            setCheckInSuccessMessage("");

            const result = await checkInCurrentUser();

            setCheckInSuccessMessage(
                `${result.employeeFirstName} ${result.employeeLastName} üçün check-in uğurla edildi.`
            );
        } catch (error: any) {
            alert(error?.response?.data?.message || "Check-in mümkün olmadı.");
        } finally {
            setCheckInLoading(false);
        }
    };

    const fullName = currentUser
        ? `${currentUser.firstName} ${currentUser.lastName}`
        : "User";

    const stats = [
        {
            title: "Employees",
            value: "Manage",
            description: "View, create and update employee records.",
            icon: Users,
            path: "/employees",
        },
        {
            title: "Departments",
            value: "Organize",
            description: "Control company departments and structure.",
            icon: Building2,
            path: "/departments",
        },
        {
            title: "Positions",
            value: "Track",
            description: "Maintain position titles and hierarchy.",
            icon: Briefcase,
            path: "/positions",
        },
        {
            title: "Attendances",
            value: "Monitor",
            description: "Check daily attendance and late records.",
            icon: Clock3,
            path: "/attendances",
        },
        {
            title: "Work Permits",
            value: "Approve",
            description: "Manage employee permit requests and approvals.",
            icon: FileText,
            path: "/work-permits",
        },
    ];

    const getBadgeClass = (ageCategory: BirthdayResponse["ageCategory"]) => {
        if (ageCategory === "QIZIL_YUBILEY") {
            return "bg-yellow-100 text-yellow-700";
        }

        if (ageCategory === "GUMUS_YUBILEY") {
            return "bg-slate-200 text-slate-700";
        }

        return "bg-blue-100 text-blue-700";
    };

    const getBadgeText = (ageCategory: BirthdayResponse["ageCategory"]) => {
        if (ageCategory === "QIZIL_YUBILEY") return "Qızıl yubiley";
        if (ageCategory === "GUMUS_YUBILEY") return "Gümüş yubiley";
        return "Adi yaş";
    };

    return (
        <div className="space-y-8">
            <section className="overflow-hidden rounded-[32px] bg-gradient-to-r from-[#08152f] via-[#15357d] to-[#2254e6] px-8 py-10 text-white shadow-xl">
                <div className="grid items-center gap-8 xl:grid-cols-[1.15fr_0.85fr]">
                    <div>
                        <p className="text-lg text-slate-200">Intranet Portal</p>

                        <h1 className="mt-4 text-4xl font-bold leading-tight text-[#f3c389] sm:text-5xl">
                            Welcome, {fullName}!
                        </h1>

                        <p className="mt-5 max-w-2xl text-[18px] leading-8 text-slate-100">
                            Manage your profile, team, attendance, work permits and reports
                            from one central panel. View key company metrics in a clean and
                            organized intranet experience.
                        </p>

                        <div className="mt-8 flex flex-wrap gap-4">
                            <button
                                onClick={handleCheckIn}
                                className="inline-flex items-center gap-3 rounded-full bg-white px-7 py-4 text-lg font-semibold text-slate-900 transition hover:bg-slate-100"
                            >
                                <CheckCircle2 size={22} />
                                {checkInLoading ? "Checking in..." : "İşə başla (Check-in)"}
                            </button>

                            <button className="inline-flex items-center gap-3 rounded-full border border-white/30 bg-white/10 px-7 py-4 text-lg font-semibold text-white transition hover:bg-white/15">
                                <FileText size={22} />
                                View Reports
                            </button>
                        </div>

                        {checkInSuccessMessage && (
                            <div className="mt-5 inline-flex rounded-2xl bg-green-100 px-4 py-3 text-sm font-medium text-green-700">
                                {checkInSuccessMessage}
                            </div>
                        )}
                    </div>

                    {isAdmin && (
                        <div className="hidden xl:block">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="group rounded-[28px] border border-white/15 bg-white/10 p-5 backdrop-blur-sm transition hover:-translate-y-1 hover:bg-white/15">
                                    <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15">
                                        <Users size={26} className="text-white" />
                                    </div>
                                    <p className="text-sm text-slate-200">Employees</p>
                                    <p className="mt-2 text-2xl font-bold text-white">
                                        {summary.employeeCount}
                                    </p>
                                    <p className="mt-2 text-sm text-slate-200 opacity-0 transition group-hover:opacity-100">
                                        Sistemdəki ümumi əməkdaş sayı
                                    </p>
                                </div>

                                <div className="group rounded-[28px] border border-white/15 bg-white/10 p-5 backdrop-blur-sm transition hover:-translate-y-1 hover:bg-white/15">
                                    <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15">
                                        <Building2 size={26} className="text-white" />
                                    </div>
                                    <p className="text-sm text-slate-200">Departments</p>
                                    <p className="mt-2 text-2xl font-bold text-white">
                                        {summary.departmentCount}
                                    </p>
                                    <p className="mt-2 text-sm text-slate-200 opacity-0 transition group-hover:opacity-100">
                                        Aktiv şöbə sayı
                                    </p>
                                </div>

                                <div className="group rounded-[28px] border border-white/15 bg-white/10 p-5 backdrop-blur-sm transition hover:-translate-y-1 hover:bg-white/15">
                                    <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15">
                                        <Clock3 size={26} className="text-white" />
                                    </div>
                                    <p className="text-sm text-slate-200">Late Today</p>
                                    <p className="mt-2 text-2xl font-bold text-white">
                                        {summary.todayLateCount}
                                    </p>
                                    <p className="mt-2 text-sm text-slate-200 opacity-0 transition group-hover:opacity-100">
                                        Bu gün gecikən əməkdaş sayı
                                    </p>
                                </div>

                                <div className="group rounded-[28px] border border-white/15 bg-white/10 p-5 backdrop-blur-sm transition hover:-translate-y-1 hover:bg-white/15">
                                    <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15">
                                        <FileText size={26} className="text-white" />
                                    </div>
                                    <p className="text-sm text-slate-200">Pending Permits</p>
                                    <p className="mt-2 text-2xl font-bold text-white">
                                        {summary.pendingWorkPermitCount}
                                    </p>
                                    <p className="mt-2 text-sm text-slate-200 opacity-0 transition group-hover:opacity-100">
                                        Admin cavabı gözləyən icazələr
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </section>

            <section className="grid grid-cols-1 items-start gap-5 xl:grid-cols-3">
                <div className="xl:col-span-2">
                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                        {stats.map((item) => {
                            const Icon = item.icon;

                            return (
                                <div
                                    key={item.title}
                                    onClick={() => navigate(item.path)}
                                    className="cursor-pointer rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                                >
                                    <div className="flex items-start justify-between">
                                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                                            <Icon size={22} />
                                        </div>

                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                navigate(item.path);
                                            }}
                                            className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                                        >
                                            <ArrowUpRight size={18} />
                                        </button>
                                    </div>

                                    <h3 className="mt-5 text-xl font-bold text-slate-900">
                                        {item.title}
                                    </h3>
                                    <p className="mt-2 text-sm font-medium text-blue-600">
                                        {item.value}
                                    </p>
                                    <p className="mt-3 text-sm leading-6 text-slate-500">
                                        {item.description}
                                    </p>
                                </div>
                            );
                        })}
                    </div>
                </div>

                <div className="h-fit self-start rounded-3xl bg-gradient-to-b from-blue-600 to-blue-700 p-6 text-white shadow-lg">
                    <div className="mb-5 flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15">
                            <CalendarDays size={22} />
                        </div>

                        <div>
                            <h2 className="text-xl font-bold">Bu ayki Ad Günləri</h2>
                            <p className="text-sm text-blue-100">Bu ay ad günü olan əməkdaşlar</p>
                        </div>
                    </div>

                    {birthdaysLoading ? (
                        <div className="rounded-2xl border border-white/10 bg-white/10 p-6 text-sm text-blue-50">
                            Yüklənir...
                        </div>
                    ) : birthdays.length === 0 ? (
                        <div className="rounded-2xl border border-white/10 bg-white/10 p-6 text-sm text-blue-50">
                            Bu ay üçün ad günü məlumatı yoxdur.
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {birthdays.map((item) => (
                                <div
                                    key={item.employeeId}
                                    className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm"
                                >
                                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                                        <div>
                                            <h3 className="text-lg font-bold">{item.fullName}</h3>
                                            <p className="mt-1 text-sm text-blue-100">
                                                {item.birthDate}
                                            </p>
                                            <p className="mt-2 text-sm text-blue-50">
                                                Bu il {item.age} yaşı tamam olur
                                            </p>
                                        </div>

                                        <span
                                            className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ${getBadgeClass(
                                                item.ageCategory
                                            )}`}
                                        >
                                            {getBadgeText(item.ageCategory)}
                                        </span>
                                    </div>

                                    <p className="mt-3 text-sm text-blue-50">{item.message}</p>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
};

export default DashboardPage;