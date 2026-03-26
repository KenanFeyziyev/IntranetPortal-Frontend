import { useEffect, useState } from "react";
import { Clock3, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import {
    checkInAttendance,
    createAttendance,
    deleteAttendance,
    getAllAttendances,
    getLateEmployees,
    updateAttendance,
} from "../../api/attendanceApi";
import { getAllEmployees } from "../../api/employeeApi";
import type {
    AttendanceResponse,
    LateEmployeeResponse,
} from "../../types/attendance";
import type { EmployeeResponse } from "../../types/employee";

type AttendanceForm = {
    actionDate: string;
    employeeId: string;
};

type AttendanceFormErrors = Partial<Record<keyof AttendanceForm, string>>;

const validateAttendanceField = (
    name: keyof AttendanceForm,
    value: string
): string => {
    switch (name) {
        case "actionDate":
            if (!value.trim()) return "Tarix mütləqdir.";
            return "";
        case "employeeId":
            if (!value.trim()) return "Employee seçilməlidir.";
            return "";
        default:
            return "";
    }
};

const validateAttendanceForm = (form: AttendanceForm): AttendanceFormErrors => {
    const errors: AttendanceFormErrors = {};

    (Object.keys(form) as Array<keyof AttendanceForm>).forEach((key) => {
        const error = validateAttendanceField(key, form[key]);
        if (error) {
            errors[key] = error;
        }
    });

    return errors;
};

const AttendanceListPage = () => {
    const [attendances, setAttendances] = useState<AttendanceResponse[]>([]);
    const [filteredAttendances, setFilteredAttendances] = useState<AttendanceResponse[]>([]);
    const [employees, setEmployees] = useState<EmployeeResponse[]>([]);

    const [loading, setLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState("");
    const [search, setSearch] = useState("");

    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [editingAttendance, setEditingAttendance] = useState<AttendanceResponse | null>(null);

    const [isCheckInOpen, setIsCheckInOpen] = useState(false);
    const [cardCode, setCardCode] = useState("");
    const [checkInResult, setCheckInResult] = useState<AttendanceResponse | null>(null);

    const [isLateOpen, setIsLateOpen] = useState(false);
    const [lateDate, setLateDate] = useState("");
    const [lateEmployees, setLateEmployees] = useState<LateEmployeeResponse[]>([]);
    const [lateLoading, setLateLoading] = useState(false);

    const initialForm: AttendanceForm = {
        actionDate: "",
        employeeId: "",
    };

    const [createForm, setCreateForm] = useState<AttendanceForm>(initialForm);
    const [editForm, setEditForm] = useState<AttendanceForm>(initialForm);

    const [createErrors, setCreateErrors] = useState<AttendanceFormErrors>({});
    const [editErrors, setEditErrors] = useState<AttendanceFormErrors>({});

    const getInputClass = (hasError?: boolean) =>
        `w-full rounded-2xl border px-4 py-3 outline-none transition ${hasError
            ? "border-red-500 bg-red-50 focus:border-red-500"
            : "border-slate-300 focus:border-blue-500"
        }`;

    const fetchAll = async () => {
        try {
            setLoading(true);
            setErrorMessage("");

            const [attendanceData, employeeData] = await Promise.all([
                getAllAttendances(),
                getAllEmployees(),
            ]);

            setAttendances(attendanceData);
            setFilteredAttendances(attendanceData);
            setEmployees(employeeData);
        } catch (error: any) {
            setErrorMessage(error?.response?.data?.message || "Failed to load attendances.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAll();
    }, []);

    useEffect(() => {
        const filtered = attendances.filter((attendance) => {
            const fullName =
                `${attendance.employeeFirstName} ${attendance.employeeLastName}`.toLowerCase();

            return (
                fullName.includes(search.toLowerCase()) ||
                attendance.actionDate.toLowerCase().includes(search.toLowerCase()) ||
                String(attendance.employeeId).includes(search.toLowerCase())
            );
        });

        setFilteredAttendances(filtered);
    }, [search, attendances]);

    const handleCreateChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
    ) => {
        const { name, value } = e.target;
        const fieldName = name as keyof AttendanceForm;

        setCreateForm((prev) => ({
            ...prev,
            [name]: value,
        }));

        const error = validateAttendanceField(fieldName, value);
        setCreateErrors((prev) => ({
            ...prev,
            [fieldName]: error,
        }));
    };

    const handleEditChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
    ) => {
        const { name, value } = e.target;
        const fieldName = name as keyof AttendanceForm;

        setEditForm((prev) => ({
            ...prev,
            [name]: value,
        }));

        const error = validateAttendanceField(fieldName, value);
        setEditErrors((prev) => ({
            ...prev,
            [fieldName]: error,
        }));
    };

    const handleCreateAttendance = async () => {
        const errors = validateAttendanceForm(createForm);
        setCreateErrors(errors);

        if (Object.keys(errors).length > 0) {
            return;
        }

        try {
            await createAttendance({
                actionDate: createForm.actionDate,
                employeeId: Number(createForm.employeeId),
            });

            setIsCreateOpen(false);
            setCreateForm(initialForm);
            setCreateErrors({});
            await fetchAll();
        } catch (error: any) {
            alert(error?.response?.data?.message || "Attendance yaratmaq mümkün olmadı.");
        }
    };

    const handleEditClick = (attendance: AttendanceResponse) => {
        setEditingAttendance(attendance);
        setEditForm({
            actionDate: attendance.actionDate?.slice(0, 16) || "",
            employeeId: String(attendance.employeeId),
        });
        setEditErrors({});
    };

    const handleUpdateAttendance = async () => {
        if (!editingAttendance) return;

        const errors = validateAttendanceForm(editForm);
        setEditErrors(errors);

        if (Object.keys(errors).length > 0) {
            return;
        }

        try {
            await updateAttendance(editingAttendance.id, {
                actionDate: editForm.actionDate,
                employeeId: Number(editForm.employeeId),
            });

            setEditingAttendance(null);
            setEditForm(initialForm);
            setEditErrors({});
            await fetchAll();
        } catch (error: any) {
            alert(error?.response?.data?.message || "Attendance yenilənmədi.");
        }
    };

    const handleDeleteAttendance = async (id: number) => {
        const confirmed = window.confirm("Are you sure you want to delete this attendance?");
        if (!confirmed) return;

        try {
            await deleteAttendance(id);
            await fetchAll();
        } catch (error: any) {
            alert(error?.response?.data?.message || "Failed to delete attendance.");
        }
    };

    const handleCheckIn = async () => {
        if (!cardCode.trim()) return;

        try {
            const result = await checkInAttendance({ cardCode: cardCode.trim() });
            setCheckInResult(result);
            setCardCode("");
            await fetchAll();
        } catch (error: any) {
            alert(error?.response?.data?.message || "Check-in failed.");
        }
    };

    const handleFindLateEmployees = async () => {
        if (!lateDate.trim()) return;

        try {
            setLateLoading(true);
            const data = await getLateEmployees(lateDate);
            setLateEmployees(data);
        } catch (error: any) {
            alert(error?.response?.data?.message || "Failed to fetch late employees.");
        } finally {
            setLateLoading(false);
        }
    };

    const renderForm = (
        form: AttendanceForm,
        errors: AttendanceFormErrors,
        onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void
    ) => (
        <div className="grid grid-cols-1 gap-4">
            <div>
                <input
                    name="actionDate"
                    type="datetime-local"
                    value={form.actionDate}
                    onChange={onChange}
                    className={getInputClass(!!errors.actionDate)}
                />
                {errors.actionDate && (
                    <p className="mt-1 text-sm text-red-600">{errors.actionDate}</p>
                )}
            </div>

            <div>
                <select
                    name="employeeId"
                    value={form.employeeId}
                    onChange={onChange}
                    className={getInputClass(!!errors.employeeId)}
                >
                    <option value="">Select Employee</option>
                    {employees.map((employee) => (
                        <option key={employee.id} value={employee.id}>
                            {employee.firstName} {employee.lastName}
                        </option>
                    ))}
                </select>
                {errors.employeeId && (
                    <p className="mt-1 text-sm text-red-600">{errors.employeeId}</p>
                )}
            </div>
        </div>
    );

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-4 rounded-3xl bg-white p-6 shadow-sm xl:flex-row xl:items-center xl:justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">Attendances</h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Manage attendance records, check-in and late employees.
                    </p>
                </div>

                <div className="flex flex-wrap gap-3">
                    <button
                        onClick={() => setIsCheckInOpen(true)}
                        className="flex items-center gap-2 rounded-2xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                    >
                        <Clock3 size={18} />
                        Check In
                    </button>

                    <button
                        onClick={() => setIsLateOpen(true)}
                        className="flex items-center gap-2 rounded-2xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                    >
                        <Search size={18} />
                        Late Employees
                    </button>

                    <button
                        onClick={() => setIsCreateOpen(true)}
                        className="flex items-center gap-2 rounded-2xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
                    >
                        <Plus size={18} />
                        Add Attendance
                    </button>
                </div>
            </div>

            <div className="rounded-3xl bg-white p-6 shadow-sm">
                <div className="mb-6 flex items-center gap-3 rounded-2xl border border-slate-200 px-4 py-3">
                    <Search size={18} className="text-slate-400" />
                    <input
                        type="text"
                        placeholder="Search attendance..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
                    />
                </div>

                {loading ? (
                    <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-12 text-center">
                        <p className="text-lg font-medium text-slate-700">Loading attendances...</p>
                    </div>
                ) : errorMessage ? (
                    <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
                        <p className="font-medium text-red-600">{errorMessage}</p>
                    </div>
                ) : filteredAttendances.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-12 text-center">
                        <h3 className="text-xl font-semibold text-slate-800">No attendances found</h3>
                        <p className="mt-2 text-sm text-slate-500">
                            Try another search or create a new attendance.
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto rounded-2xl border border-slate-200">
                        <table className="min-w-full divide-y divide-slate-200">
                            <thead className="bg-slate-50">
                                <tr>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">ID</th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Employee</th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Employee ID</th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Action Date</th>
                                    <th className="px-6 py-4 text-right text-sm font-semibold text-slate-700">Actions</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-200 bg-white">
                                {filteredAttendances.map((attendance) => (
                                    <tr key={attendance.id} className="hover:bg-slate-50">
                                        <td className="px-6 py-4 text-sm text-slate-600">{attendance.id}</td>
                                        <td className="px-6 py-4 text-sm font-medium text-slate-900">
                                            {attendance.employeeFirstName} {attendance.employeeLastName}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-slate-600">{attendance.employeeId}</td>
                                        <td className="px-6 py-4 text-sm text-slate-600">{attendance.actionDate}</td>
                                        <td className="px-6 py-4">
                                            <div className="flex justify-end gap-2">
                                                <button
                                                    onClick={() => handleEditClick(attendance)}
                                                    className="rounded-xl border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-100"
                                                >
                                                    <Pencil size={16} />
                                                </button>

                                                <button
                                                    onClick={() => handleDeleteAttendance(attendance.id)}
                                                    className="rounded-xl border border-red-200 p-2 text-red-600 transition hover:bg-red-50"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {isCreateOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 px-4 py-6">
                    <div className="w-full max-w-xl rounded-3xl bg-white p-6 shadow-xl">
                        <div className="mb-4 flex items-center justify-between">
                            <div>
                                <h2 className="text-2xl font-bold text-slate-900">Create Attendance</h2>
                                <p className="mt-1 text-sm text-slate-500">Add a new attendance record.</p>
                            </div>

                            <button
                                onClick={() => {
                                    setIsCreateOpen(false);
                                    setCreateForm(initialForm);
                                    setCreateErrors({});
                                }}
                                className="rounded-xl p-2 text-slate-500 hover:bg-slate-100"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <div className="mt-5">{renderForm(createForm, createErrors, handleCreateChange)}</div>

                        <div className="mt-6 flex justify-end gap-3">
                            <button
                                onClick={() => {
                                    setIsCreateOpen(false);
                                    setCreateForm(initialForm);
                                    setCreateErrors({});
                                }}
                                className="rounded-2xl border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                            >
                                Cancel
                            </button>

                            <button
                                onClick={handleCreateAttendance}
                                className="rounded-2xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
                            >
                                Create
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {editingAttendance && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 px-4 py-6">
                    <div className="w-full max-w-xl rounded-3xl bg-white p-6 shadow-xl">
                        <div className="mb-4 flex items-center justify-between">
                            <div>
                                <h2 className="text-2xl font-bold text-slate-900">Edit Attendance</h2>
                                <p className="mt-1 text-sm text-slate-500">Update attendance information.</p>
                            </div>

                            <button
                                onClick={() => {
                                    setEditingAttendance(null);
                                    setEditForm(initialForm);
                                    setEditErrors({});
                                }}
                                className="rounded-xl p-2 text-slate-500 hover:bg-slate-100"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <div className="mt-5">{renderForm(editForm, editErrors, handleEditChange)}</div>

                        <div className="mt-6 flex justify-end gap-3">
                            <button
                                onClick={() => {
                                    setEditingAttendance(null);
                                    setEditForm(initialForm);
                                    setEditErrors({});
                                }}
                                className="rounded-2xl border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                            >
                                Cancel
                            </button>

                            <button
                                onClick={handleUpdateAttendance}
                                className="rounded-2xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
                            >
                                Save
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {isCheckInOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 px-4">
                    <div className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-xl">
                        <div className="mb-4 flex items-center justify-between">
                            <div>
                                <h2 className="text-2xl font-bold text-slate-900">Check In</h2>
                                <p className="mt-1 text-sm text-slate-500">Enter employee card code for check-in.</p>
                            </div>

                            <button
                                onClick={() => {
                                    setIsCheckInOpen(false);
                                    setCardCode("");
                                    setCheckInResult(null);
                                }}
                                className="rounded-xl p-2 text-slate-500 hover:bg-slate-100"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <div className="mt-5">
                            <input
                                type="text"
                                value={cardCode}
                                onChange={(e) => setCardCode(e.target.value)}
                                placeholder="Enter card code"
                                className="w-full rounded-2xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
                            />
                        </div>

                        <div className="mt-5">
                            <button
                                onClick={handleCheckIn}
                                className="w-full rounded-2xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
                            >
                                Check In
                            </button>
                        </div>

                        {checkInResult && (
                            <div className="mt-5 rounded-2xl bg-green-50 p-4">
                                <p className="text-sm text-slate-600">Check-in successful</p>
                                <p className="mt-2 text-lg font-bold text-green-700">
                                    {checkInResult.employeeFirstName} {checkInResult.employeeLastName}
                                </p>
                                <p className="mt-1 text-sm text-slate-600">{checkInResult.actionDate}</p>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {isLateOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 px-4 py-6">
                    <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 shadow-xl">
                        <div className="mb-4 flex items-center justify-between">
                            <div>
                                <h2 className="text-2xl font-bold text-slate-900">Late Employees</h2>
                                <p className="mt-1 text-sm text-slate-500">Find late employees by date.</p>
                            </div>

                            <button
                                onClick={() => {
                                    setIsLateOpen(false);
                                    setLateDate("");
                                    setLateEmployees([]);
                                }}
                                className="rounded-xl p-2 text-slate-500 hover:bg-slate-100"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <div className="flex flex-col gap-3 sm:flex-row">
                            <input
                                type="date"
                                value={lateDate}
                                onChange={(e) => setLateDate(e.target.value)}
                                className="w-full rounded-2xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
                            />
                            <button
                                onClick={handleFindLateEmployees}
                                className="rounded-2xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
                            >
                                Search
                            </button>
                        </div>

                        <div className="mt-6">
                            {lateLoading ? (
                                <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
                                    <p className="text-slate-700">Loading late employees...</p>
                                </div>
                            ) : lateEmployees.length === 0 ? (
                                <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
                                    <p className="text-slate-700">No late employees found.</p>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {lateEmployees.map((employee) => (
                                        <div
                                            key={employee.id}
                                            className="rounded-2xl border border-slate-200 bg-slate-50 p-4"
                                        >
                                            <h3 className="text-lg font-bold text-slate-900">
                                                {employee.firstName} {employee.lastName}
                                            </h3>
                                            <p className="mt-1 text-sm text-slate-600">{employee.email}</p>
                                            <p className="mt-1 text-sm text-slate-500">
                                                {employee.departmentName} - {employee.positionName}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AttendanceListPage;