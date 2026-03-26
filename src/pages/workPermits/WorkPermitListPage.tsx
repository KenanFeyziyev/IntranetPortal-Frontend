import { useEffect, useState } from "react";
import {
    Clock3,
    Pencil,
    Plus,
    Search,
    ShieldCheck,
    Trash2,
    X,
} from "lucide-react";
import {
    approveWorkPermit,
    createWorkPermitForCurrentUser,
    deleteWorkPermit,
    getAllWorkPermits,
    getMonthlyDuration,
    getMyWorkPermits,
    updateWorkPermit,
} from "../../api/workPermitApi";
import type {
    MonthlyDurationResponse,
    WorkPermitResponse,
} from "../../types/workPermit";
import { useAuth } from "../../hooks/useAuth";

type WorkPermitForm = {
    reason: string;
    startDate: string;
    endDate: string;
};

type WorkPermitFormErrors = Partial<Record<keyof WorkPermitForm, string>>;

const validateWorkPermitField = (
    name: keyof WorkPermitForm,
    value: string,
    form: WorkPermitForm
): string => {
    switch (name) {
        case "reason":
            if (!value.trim()) return "Səbəb mütləqdir.";
            if (value.trim().length < 3) return "Səbəb ən azı 3 simvol olmalıdır.";
            return "";

        case "startDate":
            if (!value.trim()) return "Başlama tarixi mütləqdir.";
            if (form.endDate && value && new Date(value) >= new Date(form.endDate)) {
                return "Başlama tarixi bitmə tarixindən əvvəl olmalıdır.";
            }
            return "";

        case "endDate":
            if (!value.trim()) return "Bitmə tarixi mütləqdir.";
            if (form.startDate && value && new Date(value) <= new Date(form.startDate)) {
                return "Bitmə tarixi başlama tarixindən sonra olmalıdır.";
            }
            return "";

        default:
            return "";
    }
};

const validateWorkPermitForm = (form: WorkPermitForm): WorkPermitFormErrors => {
    const errors: WorkPermitFormErrors = {};

    (Object.keys(form) as Array<keyof WorkPermitForm>).forEach((key) => {
        const error = validateWorkPermitField(key, form[key], form);
        if (error) {
            errors[key] = error;
        }
    });

    return errors;
};

const WorkPermitListPage = () => {
    const { role } = useAuth();
    const isAdmin = role === "ROLE_ADMIN";

    const [workPermits, setWorkPermits] = useState<WorkPermitResponse[]>([]);
    const [filteredWorkPermits, setFilteredWorkPermits] = useState<WorkPermitResponse[]>([]);

    const [loading, setLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState("");
    const [successMessage, setSuccessMessage] = useState("");
    const [search, setSearch] = useState("");

    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [editingWorkPermit, setEditingWorkPermit] = useState<WorkPermitResponse | null>(null);

    const [isApproveOpen, setIsApproveOpen] = useState(false);
    const [selectedPermitId, setSelectedPermitId] = useState<number | null>(null);
    const [approvedBy, setApprovedBy] = useState("");

    const [isMonthlyDurationOpen, setIsMonthlyDurationOpen] = useState(false);
    const [monthlyDuration, setMonthlyDuration] = useState<MonthlyDurationResponse>({});
    const [monthlyDurationLoading, setMonthlyDurationLoading] = useState(false);

    const initialForm: WorkPermitForm = {
        reason: "",
        startDate: "",
        endDate: "",
    };

    const [createForm, setCreateForm] = useState<WorkPermitForm>(initialForm);
    const [editForm, setEditForm] = useState<WorkPermitForm>(initialForm);

    const [createErrors, setCreateErrors] = useState<WorkPermitFormErrors>({});
    const [editErrors, setEditErrors] = useState<WorkPermitFormErrors>({});

    const getInputClass = (hasError?: boolean) =>
        `w-full rounded-2xl border px-4 py-3 outline-none transition ${hasError
            ? "border-red-500 bg-red-50 focus:border-red-500"
            : "border-slate-300 focus:border-blue-500"
        }`;

    const fetchAll = async () => {
        try {
            setLoading(true);
            setErrorMessage("");

            const permitData = isAdmin
                ? await getAllWorkPermits()
                : await getMyWorkPermits();

            setWorkPermits(permitData);
            setFilteredWorkPermits(permitData);
        } catch (error: any) {
            setErrorMessage(error?.response?.data?.message || "Failed to load work permits.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAll();
    }, [isAdmin]);

    useEffect(() => {
        const filtered = workPermits.filter((permit) => {
            const fullName =
                `${permit.employeeFirstName} ${permit.employeeLastName}`.toLowerCase();

            return (
                fullName.includes(search.toLowerCase()) ||
                permit.reason.toLowerCase().includes(search.toLowerCase()) ||
                String(permit.employeeId).includes(search.toLowerCase())
            );
        });

        setFilteredWorkPermits(filtered);
    }, [search, workPermits]);

    useEffect(() => {
        if (!successMessage) return;

        const timer = setTimeout(() => {
            setSuccessMessage("");
        }, 4000);

        return () => clearTimeout(timer);
    }, [successMessage]);

    const handleCreateChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
    ) => {
        const { name, value } = e.target;
        const fieldName = name as keyof WorkPermitForm;

        const nextForm = {
            ...createForm,
            [name]: value,
        };

        setCreateForm(nextForm);

        const error = validateWorkPermitField(fieldName, value, nextForm);
        setCreateErrors((prev) => ({
            ...prev,
            [fieldName]: error,
            ...(fieldName === "startDate"
                ? { endDate: validateWorkPermitField("endDate", nextForm.endDate, nextForm) }
                : {}),
            ...(fieldName === "endDate"
                ? { startDate: validateWorkPermitField("startDate", nextForm.startDate, nextForm) }
                : {}),
        }));
    };

    const handleEditChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
    ) => {
        const { name, value } = e.target;
        const fieldName = name as keyof WorkPermitForm;

        const nextForm = {
            ...editForm,
            [name]: value,
        };

        setEditForm(nextForm);

        const error = validateWorkPermitField(fieldName, value, nextForm);
        setEditErrors((prev) => ({
            ...prev,
            [fieldName]: error,
            ...(fieldName === "startDate"
                ? { endDate: validateWorkPermitField("endDate", nextForm.endDate, nextForm) }
                : {}),
            ...(fieldName === "endDate"
                ? { startDate: validateWorkPermitField("startDate", nextForm.startDate, nextForm) }
                : {}),
        }));
    };

    const handleCreateWorkPermit = async () => {
        const errors = validateWorkPermitForm(createForm);
        setCreateErrors(errors);

        if (Object.keys(errors).length > 0) {
            return;
        }

        try {
            await createWorkPermitForCurrentUser({
                reason: createForm.reason.trim(),
                startDate: createForm.startDate,
                endDate: createForm.endDate,
            });

            setIsCreateOpen(false);
            setCreateForm(initialForm);
            setCreateErrors({});
            setSuccessMessage("Sorğunuz adminə göndərildi.");
            await fetchAll();
        } catch (error: any) {
            alert(error?.response?.data?.message || "Work permit yaratmaq mümkün olmadı.");
        }
    };

    const handleEditClick = (permit: WorkPermitResponse) => {
        setEditingWorkPermit(permit);
        setEditForm({
            reason: permit.reason || "",
            startDate: permit.startDate?.slice(0, 16) || "",
            endDate: permit.endDate?.slice(0, 16) || "",
        });
        setEditErrors({});
    };

    const handleUpdateWorkPermit = async () => {
        if (!editingWorkPermit) return;

        const errors = validateWorkPermitForm(editForm);
        setEditErrors(errors);

        if (Object.keys(errors).length > 0) {
            return;
        }

        try {
            await updateWorkPermit(editingWorkPermit.id, {
                reason: editForm.reason.trim(),
                startDate: editForm.startDate,
                endDate: editForm.endDate,
            });

            setEditingWorkPermit(null);
            setEditForm(initialForm);
            setEditErrors({});
            setSuccessMessage("Work permit yeniləndi.");
            await fetchAll();
        } catch (error: any) {
            alert(error?.response?.data?.message || "Work permit yenilənmədi.");
        }
    };

    const handleDeleteWorkPermit = async (id: number) => {
        const confirmed = window.confirm("Are you sure you want to delete this work permit?");
        if (!confirmed) return;

        try {
            await deleteWorkPermit(id);
            setSuccessMessage("Work permit silindi.");
            await fetchAll();
        } catch (error: any) {
            alert(error?.response?.data?.message || "Failed to delete work permit.");
        }
    };

    const handleOpenApproveModal = (id: number) => {
        setSelectedPermitId(id);
        setApprovedBy("");
        setIsApproveOpen(true);
    };

    const handleApproveWorkPermit = async () => {
        if (!selectedPermitId || !approvedBy.trim()) return;

        try {
            await approveWorkPermit(selectedPermitId, {
                approvedBy: approvedBy.trim(),
            });

            setIsApproveOpen(false);
            setSelectedPermitId(null);
            setApprovedBy("");
            setSuccessMessage("İcazə admin tərəfindən təsdiqləndi.");
            await fetchAll();
        } catch (error: any) {
            alert(error?.response?.data?.message || "Failed to approve work permit.");
        }
    };

    const handleOpenMonthlyDuration = async () => {
        try {
            setIsMonthlyDurationOpen(true);
            setMonthlyDurationLoading(true);
            const data = await getMonthlyDuration();
            setMonthlyDuration(data);
        } catch (error: any) {
            alert(error?.response?.data?.message || "Failed to fetch monthly duration.");
        } finally {
            setMonthlyDurationLoading(false);
        }
    };

    const getStatusText = (permit: WorkPermitResponse) => {
        if (permit.isApproved) return "Təsdiqlənib";
        return "Admin cavabı gözlənilir";
    };

    const getStatusClass = (permit: WorkPermitResponse) => {
        if (permit.isApproved) return "bg-green-100 text-green-700";
        return "bg-yellow-100 text-yellow-700";
    };

    const renderForm = (
        form: WorkPermitForm,
        errors: WorkPermitFormErrors,
        onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void
    ) => (
        <div className="grid grid-cols-1 gap-4">
            <div>
                <input
                    name="reason"
                    value={form.reason}
                    onChange={onChange}
                    placeholder="Reason"
                    className={getInputClass(!!errors.reason)}
                />
                {errors.reason && (
                    <p className="mt-1 text-sm text-red-600">{errors.reason}</p>
                )}
            </div>

            <div>
                <input
                    name="startDate"
                    type="datetime-local"
                    value={form.startDate}
                    onChange={onChange}
                    className={getInputClass(!!errors.startDate)}
                />
                {errors.startDate && (
                    <p className="mt-1 text-sm text-red-600">{errors.startDate}</p>
                )}
            </div>

            <div>
                <input
                    name="endDate"
                    type="datetime-local"
                    value={form.endDate}
                    onChange={onChange}
                    className={getInputClass(!!errors.endDate)}
                />
                {errors.endDate && (
                    <p className="mt-1 text-sm text-red-600">{errors.endDate}</p>
                )}
            </div>
        </div>
    );

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-4 rounded-3xl bg-white p-6 shadow-sm xl:flex-row xl:items-center xl:justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">Work Permits</h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Manage work permits, approvals and monthly duration reports.
                    </p>
                </div>

                <div className="flex flex-wrap gap-3">
                    <button
                        onClick={handleOpenMonthlyDuration}
                        className="flex items-center gap-2 rounded-2xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                    >
                        <Clock3 size={18} />
                        Monthly Duration
                    </button>

                    <button
                        onClick={() => setIsCreateOpen(true)}
                        className="flex items-center gap-2 rounded-2xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
                    >
                        <Plus size={18} />
                        {isAdmin ? "Add Work Permit" : "Request Permission"}
                    </button>
                </div>
            </div>

            {successMessage && (
                <div className="rounded-2xl border border-green-200 bg-green-50 px-5 py-4">
                    <p className="text-sm font-medium text-green-700">{successMessage}</p>
                </div>
            )}

            <div className="rounded-3xl bg-white p-6 shadow-sm">
                <div className="mb-6 flex items-center gap-3 rounded-2xl border border-slate-200 px-4 py-3">
                    <Search size={18} className="text-slate-400" />
                    <input
                        type="text"
                        placeholder="Search work permit..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
                    />
                </div>

                {loading ? (
                    <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-12 text-center">
                        <p className="text-lg font-medium text-slate-700">Loading work permits...</p>
                    </div>
                ) : errorMessage ? (
                    <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
                        <p className="font-medium text-red-600">{errorMessage}</p>
                    </div>
                ) : filteredWorkPermits.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-12 text-center">
                        <h3 className="text-xl font-semibold text-slate-800">No work permits found</h3>
                        <p className="mt-2 text-sm text-slate-500">
                            Try another search or create a new work permit.
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto rounded-2xl border border-slate-200">
                        <table className="min-w-full divide-y divide-slate-200">
                            <thead className="bg-slate-50">
                                <tr>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">ID</th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Employee</th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Reason</th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Start Date</th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">End Date</th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Duration</th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Status</th>
                                    <th className="px-6 py-4 text-right text-sm font-semibold text-slate-700">Actions</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-200 bg-white">
                                {filteredWorkPermits.map((permit) => (
                                    <tr key={permit.id} className="hover:bg-slate-50">
                                        <td className="px-6 py-4 text-sm text-slate-600">{permit.id}</td>
                                        <td className="px-6 py-4 text-sm font-medium text-slate-900">
                                            {permit.employeeFirstName} {permit.employeeLastName}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-slate-600">
                                            <div className="space-y-1">
                                                <p>{permit.reason}</p>
                                                {permit.isApproved && permit.approvedBy && (
                                                    <p className="text-xs text-green-700">
                                                        Admin təsdiqi: {permit.approvedBy}
                                                    </p>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-slate-600">{permit.startDate}</td>
                                        <td className="px-6 py-4 text-sm text-slate-600">{permit.endDate}</td>
                                        <td className="px-6 py-4 text-sm text-slate-600">
                                            {permit.permitDurationInMinutes ?? 0} min
                                        </td>
                                        <td className="px-6 py-4 text-sm">
                                            <div className="flex flex-col gap-1">
                                                <span
                                                    className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ${getStatusClass(
                                                        permit
                                                    )}`}
                                                >
                                                    {getStatusText(permit)}
                                                </span>

                                                {permit.isApproved && permit.approvedDate && (
                                                    <span className="text-xs text-slate-500">
                                                        {permit.approvedDate}
                                                    </span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex justify-end gap-2">
                                                {isAdmin && !permit.isApproved && !permit.isDeleted && (
                                                    <button
                                                        onClick={() => handleOpenApproveModal(permit.id)}
                                                        className="rounded-xl border border-green-200 p-2 text-green-600 transition hover:bg-green-50"
                                                    >
                                                        <ShieldCheck size={16} />
                                                    </button>
                                                )}

                                                {isAdmin && (
                                                    <>
                                                        <button
                                                            onClick={() => handleEditClick(permit)}
                                                            className="rounded-xl border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-100"
                                                        >
                                                            <Pencil size={16} />
                                                        </button>

                                                        <button
                                                            onClick={() => handleDeleteWorkPermit(permit.id)}
                                                            className="rounded-xl border border-red-200 p-2 text-red-600 transition hover:bg-red-50"
                                                        >
                                                            <Trash2 size={16} />
                                                        </button>
                                                    </>
                                                )}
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
                                <h2 className="text-2xl font-bold text-slate-900">
                                    {isAdmin ? "Create Work Permit" : "Request Permission"}
                                </h2>
                                <p className="mt-1 text-sm text-slate-500">
                                    {isAdmin
                                        ? "Add a new work permit."
                                        : "Create a new permission request."}
                                </p>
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
                                onClick={handleCreateWorkPermit}
                                className="rounded-2xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
                            >
                                {isAdmin ? "Create" : "Send Request"}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {editingWorkPermit && isAdmin && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 px-4 py-6">
                    <div className="w-full max-w-xl rounded-3xl bg-white p-6 shadow-xl">
                        <div className="mb-4 flex items-center justify-between">
                            <div>
                                <h2 className="text-2xl font-bold text-slate-900">Edit Work Permit</h2>
                                <p className="mt-1 text-sm text-slate-500">Update work permit information.</p>
                            </div>

                            <button
                                onClick={() => {
                                    setEditingWorkPermit(null);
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
                                    setEditingWorkPermit(null);
                                    setEditForm(initialForm);
                                    setEditErrors({});
                                }}
                                className="rounded-2xl border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                            >
                                Cancel
                            </button>

                            <button
                                onClick={handleUpdateWorkPermit}
                                className="rounded-2xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
                            >
                                Save
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {isApproveOpen && isAdmin && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 px-4">
                    <div className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-xl">
                        <div className="mb-4 flex items-center justify-between">
                            <div>
                                <h2 className="text-2xl font-bold text-slate-900">Approve Work Permit</h2>
                                <p className="mt-1 text-sm text-slate-500">Enter approver name.</p>
                            </div>

                            <button
                                onClick={() => {
                                    setIsApproveOpen(false);
                                    setSelectedPermitId(null);
                                    setApprovedBy("");
                                }}
                                className="rounded-xl p-2 text-slate-500 hover:bg-slate-100"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <div className="mt-5">
                            <input
                                type="text"
                                value={approvedBy}
                                onChange={(e) => setApprovedBy(e.target.value)}
                                placeholder="Approved by"
                                className="w-full rounded-2xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
                            />
                        </div>

                        <div className="mt-5">
                            <button
                                onClick={handleApproveWorkPermit}
                                className="w-full rounded-2xl bg-green-600 px-5 py-3 text-sm font-semibold text-white hover:bg-green-700"
                            >
                                Approve
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {isMonthlyDurationOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 px-4 py-6">
                    <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 shadow-xl">
                        <div className="mb-4 flex items-center justify-between">
                            <div>
                                <h2 className="text-2xl font-bold text-slate-900">Monthly Duration Report</h2>
                                <p className="mt-1 text-sm text-slate-500">
                                    Total permit duration for the current month.
                                </p>
                            </div>

                            <button
                                onClick={() => {
                                    setIsMonthlyDurationOpen(false);
                                    setMonthlyDuration({});
                                }}
                                className="rounded-xl p-2 text-slate-500 hover:bg-slate-100"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        {monthlyDurationLoading ? (
                            <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
                                <p className="text-slate-700">Loading monthly duration...</p>
                            </div>
                        ) : Object.keys(monthlyDuration).length === 0 ? (
                            <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
                                <p className="text-slate-700">No monthly duration data found.</p>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {Object.entries(monthlyDuration).map(([employeeName, duration]) => (
                                    <div
                                        key={employeeName}
                                        className="rounded-2xl border border-slate-200 bg-slate-50 p-4"
                                    >
                                        <h3 className="text-lg font-bold text-slate-900">{employeeName}</h3>
                                        <p className="mt-1 text-sm text-slate-600">{duration}</p>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default WorkPermitListPage;
