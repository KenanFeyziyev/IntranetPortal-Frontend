import { useEffect, useState } from "react";
import {
    Calculator,
    Cake,
    Pencil,
    Plus,
    Search,
    Trash2,
    X,
} from "lucide-react";
import {
    createEmployee,
    deleteEmployee,
    getAllEmployees,
    getBirthdaysThisMonth,
    getNetSalary,
    updateEmployee,
} from "../../api/employeeApi";
import { getAllDepartments } from "../../api/departmentApi";
import { getAllPositions } from "../../api/positionApi";
import type {
    BirthdayResponse,
    EmployeeResponse,
    Role,
} from "../../types/employee";
import type { DepartmentResponse } from "../../types/department";
import type { PositionResponse } from "../../types/position";

type EmployeeForm = {
    firstName: string;
    lastName: string;
    patronymic: string;
    birthDate: string;
    email: string;
    phoneNumber: string;
    address: string;
    password: string;
    cardCode: string;
    departmentId: string;
    positionId: string;
    role: Role;
    isActive: boolean;
};

type EmployeeFormErrors = Partial<Record<keyof EmployeeForm, string>>;

const nameRegex = /^[A-Za-zÀ-ÿƏəĞğİıÖöŞşÜüÇç\s'-]+$/;
const phoneRegex = /^[0-9+\-\s()]+$/;

const validateEmployeeField = (
    name: keyof EmployeeForm,
    value: string | boolean,
    isEdit = false
): string => {
    switch (name) {
        case "firstName":
            if (!String(value).trim()) return "Ad mütləqdir.";
            if (!nameRegex.test(String(value).trim())) {
                return "Ad düzgün formatda daxil edilməyib.";
            }
            return "";

        case "lastName":
            if (!String(value).trim()) return "Soyad mütləqdir.";
            if (!nameRegex.test(String(value).trim())) {
                return "Soyad düzgün formatda daxil edilməyib.";
            }
            return "";

        case "patronymic":
            if (String(value).trim() && !nameRegex.test(String(value).trim())) {
                return "Ata adı düzgün formatda daxil edilməyib.";
            }
            return "";

        case "birthDate":
            if (!String(value).trim()) return "Doğum tarixi mütləqdir.";
            return "";

        case "email":
            if (!String(value).trim()) return "Email mütləqdir.";
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value).trim())) {
                return "Email düzgün formatda daxil edilməyib.";
            }
            return "";

        case "phoneNumber":
            if (String(value).trim() && !phoneRegex.test(String(value).trim())) {
                return "Telefon nömrəsi düzgün formatda daxil edilməyib.";
            }
            return "";

        case "address":
            if (String(value).trim().length < 3) {
                return "Ünvan ən azı 3 simvol olmalıdır.";
            }
            return "";

        case "password":
            if (!isEdit && !String(value).trim()) return "Şifrə mütləqdir.";
            if (String(value).trim() && String(value).trim().length < 6) {
                return "Şifrə ən azı 6 simvol olmalıdır.";
            }
            return "";

        case "cardCode":
            if (!String(value).trim()) return "Card code mütləqdir.";
            return "";

        case "departmentId":
            if (!String(value).trim()) return "Department seçilməlidir.";
            return "";

        case "positionId":
            if (!String(value).trim()) return "Position seçilməlidir.";
            return "";

        case "role":
            if (!String(value).trim()) return "Role seçilməlidir.";
            return "";

        default:
            return "";
    }
};

const validateEmployeeForm = (
    form: EmployeeForm,
    isEdit = false
): EmployeeFormErrors => {
    const errors: EmployeeFormErrors = {};

    (Object.keys(form) as Array<keyof EmployeeForm>).forEach((key) => {
        if (key === "isActive") return;

        const error = validateEmployeeField(key, form[key], isEdit);
        if (error) {
            errors[key] = error;
        }
    });

    return errors;
};

const EmployeeListPage = () => {
    const [employees, setEmployees] = useState<EmployeeResponse[]>([]);
    const [filteredEmployees, setFilteredEmployees] = useState<EmployeeResponse[]>(
        []
    );
    const [departments, setDepartments] = useState<DepartmentResponse[]>([]);
    const [positions, setPositions] = useState<PositionResponse[]>([]);

    const [loading, setLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState("");
    const [search, setSearch] = useState("");

    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [editingEmployee, setEditingEmployee] =
        useState<EmployeeResponse | null>(null);

    const [isNetSalaryOpen, setIsNetSalaryOpen] = useState(false);
    const [grossSalary, setGrossSalary] = useState("");
    const [netSalaryResult, setNetSalaryResult] = useState<number | null>(null);
    const [netSalaryLoading, setNetSalaryLoading] = useState(false);

    const [isBirthdaysOpen, setIsBirthdaysOpen] = useState(false);
    const [birthdays, setBirthdays] = useState<BirthdayResponse[]>([]);
    const [birthdaysLoading, setBirthdaysLoading] = useState(false);

    const initialForm: EmployeeForm = {
        firstName: "",
        lastName: "",
        patronymic: "",
        birthDate: "",
        email: "",
        phoneNumber: "",
        address: "",
        password: "",
        cardCode: "",
        departmentId: "",
        positionId: "",
        role: "ROLE_USER",
        isActive: true,
    };

    const [createForm, setCreateForm] = useState<EmployeeForm>(initialForm);
    const [editForm, setEditForm] = useState<EmployeeForm>(initialForm);

    const [createErrors, setCreateErrors] = useState<EmployeeFormErrors>({});
    const [editErrors, setEditErrors] = useState<EmployeeFormErrors>({});

    const getInputClass = (hasError?: boolean) =>
        `w-full rounded-2xl border px-4 py-3 outline-none transition ${hasError
            ? "border-red-500 bg-red-50 focus:border-red-500"
            : "border-slate-300 focus:border-blue-500"
        }`;

    const fetchAll = async () => {
        try {
            setLoading(true);
            setErrorMessage("");

            const [employeeData, departmentData, positionData] = await Promise.all([
                getAllEmployees(),
                getAllDepartments(),
                getAllPositions(),
            ]);

            setEmployees(employeeData);
            setFilteredEmployees(employeeData);
            setDepartments(departmentData);
            setPositions(positionData);
        } catch (error: any) {
            setErrorMessage(
                error?.response?.data?.message || "Failed to load employees."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAll();
    }, []);

    useEffect(() => {
        const filtered = employees.filter((employee) => {
            const fullName =
                `${employee.firstName} ${employee.lastName} ${employee.patronymic || ""
                    }`.toLowerCase();

            return (
                fullName.includes(search.toLowerCase()) ||
                employee.email.toLowerCase().includes(search.toLowerCase()) ||
                (employee.departmentName || "")
                    .toLowerCase()
                    .includes(search.toLowerCase()) ||
                (employee.positionName || "")
                    .toLowerCase()
                    .includes(search.toLowerCase())
            );
        });

        setFilteredEmployees(filtered);
    }, [search, employees]);

    const handleCreateChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
    ) => {
        const { name, value, type } = e.target;
        const fieldName = name as keyof EmployeeForm;
        const fieldValue =
            type === "checkbox"
                ? (e.target as HTMLInputElement).checked
                : value;

        setCreateForm((prev) => ({
            ...prev,
            [name]: fieldValue,
        }));

        if (type !== "checkbox") {
            const error = validateEmployeeField(fieldName, fieldValue, false);
            setCreateErrors((prev) => ({
                ...prev,
                [fieldName]: error,
            }));
        }
    };

    const handleEditChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
    ) => {
        const { name, value, type } = e.target;
        const fieldName = name as keyof EmployeeForm;
        const fieldValue =
            type === "checkbox"
                ? (e.target as HTMLInputElement).checked
                : value;

        setEditForm((prev) => ({
            ...prev,
            [name]: fieldValue,
        }));

        if (type !== "checkbox") {
            const error = validateEmployeeField(fieldName, fieldValue, true);
            setEditErrors((prev) => ({
                ...prev,
                [fieldName]: error,
            }));
        }
    };

    const handleCreateEmployee = async () => {
        const errors = validateEmployeeForm(createForm, false);
        setCreateErrors(errors);

        if (Object.keys(errors).length > 0) {
            return;
        }

        try {
            await createEmployee({
                firstName: createForm.firstName.trim(),
                lastName: createForm.lastName.trim(),
                patronymic: createForm.patronymic.trim(),
                birthDate: createForm.birthDate,
                email: createForm.email.trim(),
                phoneNumber: createForm.phoneNumber.trim(),
                address: createForm.address.trim(),
                password: createForm.password,
                cardCode: createForm.cardCode.trim(),
                departmentId: Number(createForm.departmentId),
                positionId: Number(createForm.positionId),
                role: createForm.role,
                isActive: createForm.isActive,
            });

            setIsCreateOpen(false);
            setCreateForm(initialForm);
            setCreateErrors({});
            await fetchAll();
        } catch (error: any) {
            alert(error?.response?.data?.message || "Employee yaratmaq mümkün olmadı.");
        }
    };

    const handleEditClick = (employee: EmployeeResponse) => {
        setEditingEmployee(employee);
        setEditForm({
            firstName: employee.firstName || "",
            lastName: employee.lastName || "",
            patronymic: employee.patronymic || "",
            birthDate: employee.birthDate || "",
            email: employee.email || "",
            phoneNumber: employee.phoneNumber || "",
            address: employee.address || "",
            password: "",
            cardCode: employee.cardCode || "",
            departmentId: employee.departmentId ? String(employee.departmentId) : "",
            positionId: employee.positionId ? String(employee.positionId) : "",
            role: employee.role,
            isActive: employee.isActive ?? true,
        });
        setEditErrors({});
    };

    const handleUpdateEmployee = async () => {
        if (!editingEmployee) return;

        const errors = validateEmployeeForm(editForm, true);
        setEditErrors(errors);

        if (Object.keys(errors).length > 0) {
            return;
        }

        try {
            await updateEmployee(editingEmployee.id, {
                firstName: editForm.firstName.trim(),
                lastName: editForm.lastName.trim(),
                patronymic: editForm.patronymic.trim(),
                birthDate: editForm.birthDate,
                email: editForm.email.trim(),
                phoneNumber: editForm.phoneNumber.trim(),
                address: editForm.address.trim(),
                password: editForm.password || undefined,
                cardCode: editForm.cardCode.trim(),
                departmentId: Number(editForm.departmentId),
                positionId: Number(editForm.positionId),
                role: editForm.role,
                isActive: editForm.isActive,
            });

            setEditingEmployee(null);
            setEditForm(initialForm);
            setEditErrors({});
            await fetchAll();
        } catch (error: any) {
            alert(error?.response?.data?.message || "Employee yenilənmədi.");
        }
    };

    const handleDeleteEmployee = async (id: number) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this employee?"
        );
        if (!confirmed) return;

        try {
            await deleteEmployee(id);
            await fetchAll();
        } catch (error: any) {
            alert(error?.response?.data?.message || "Failed to delete employee.");
        }
    };

    const handleCalculateNetSalary = async () => {
        if (!grossSalary.trim()) return;

        try {
            setNetSalaryLoading(true);
            const result = await getNetSalary(Number(grossSalary));
            setNetSalaryResult(result);
        } catch (error: any) {
            alert(error?.response?.data?.message || "Failed to calculate net salary.");
        } finally {
            setNetSalaryLoading(false);
        }
    };

    const handleOpenBirthdays = async () => {
        try {
            setIsBirthdaysOpen(true);
            setBirthdaysLoading(true);
            const data = await getBirthdaysThisMonth();
            setBirthdays(data);
        } catch (error: any) {
            alert(error?.response?.data?.message || "Failed to fetch birthdays.");
        } finally {
            setBirthdaysLoading(false);
        }
    };

    const renderForm = (
        form: EmployeeForm,
        errors: EmployeeFormErrors,
        onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void,
        isEdit = false
    ) => (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
                <input
                    name="firstName"
                    value={form.firstName}
                    onChange={onChange}
                    placeholder="First Name"
                    className={getInputClass(!!errors.firstName)}
                />
                {errors.firstName && (
                    <p className="mt-1 text-sm text-red-600">{errors.firstName}</p>
                )}
            </div>

            <div>
                <input
                    name="lastName"
                    value={form.lastName}
                    onChange={onChange}
                    placeholder="Last Name"
                    className={getInputClass(!!errors.lastName)}
                />
                {errors.lastName && (
                    <p className="mt-1 text-sm text-red-600">{errors.lastName}</p>
                )}
            </div>

            <div>
                <input
                    name="patronymic"
                    value={form.patronymic}
                    onChange={onChange}
                    placeholder="Patronymic"
                    className={getInputClass(!!errors.patronymic)}
                />
                {errors.patronymic && (
                    <p className="mt-1 text-sm text-red-600">{errors.patronymic}</p>
                )}
            </div>

            <div>
                <input
                    name="birthDate"
                    type="date"
                    value={form.birthDate}
                    onChange={onChange}
                    className={getInputClass(!!errors.birthDate)}
                />
                {errors.birthDate && (
                    <p className="mt-1 text-sm text-red-600">{errors.birthDate}</p>
                )}
            </div>

            <div>
                <input
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={onChange}
                    placeholder="Email"
                    className={getInputClass(!!errors.email)}
                />
                {errors.email && (
                    <p className="mt-1 text-sm text-red-600">{errors.email}</p>
                )}
            </div>

            <div>
                <input
                    name="phoneNumber"
                    value={form.phoneNumber}
                    onChange={onChange}
                    placeholder="Phone Number"
                    className={getInputClass(!!errors.phoneNumber)}
                />
                {errors.phoneNumber && (
                    <p className="mt-1 text-sm text-red-600">{errors.phoneNumber}</p>
                )}
            </div>

            <div className="md:col-span-2">
                <input
                    name="address"
                    value={form.address}
                    onChange={onChange}
                    placeholder="Address"
                    className={getInputClass(!!errors.address)}
                />
                {errors.address && (
                    <p className="mt-1 text-sm text-red-600">{errors.address}</p>
                )}
            </div>

            <div>
                <input
                    name="cardCode"
                    value={form.cardCode}
                    onChange={onChange}
                    placeholder="Card Code"
                    className={getInputClass(!!errors.cardCode)}
                />
                {errors.cardCode && (
                    <p className="mt-1 text-sm text-red-600">{errors.cardCode}</p>
                )}
            </div>

            <div>
                <input
                    name="password"
                    type="password"
                    value={form.password}
                    onChange={onChange}
                    placeholder={isEdit ? "Leave blank to keep current password" : "Password"}
                    className={getInputClass(!!errors.password)}
                />
                {errors.password && (
                    <p className="mt-1 text-sm text-red-600">{errors.password}</p>
                )}
            </div>

            <div>
                <select
                    name="departmentId"
                    value={form.departmentId}
                    onChange={onChange}
                    className={getInputClass(!!errors.departmentId)}
                >
                    <option value="">Select Department</option>
                    {departments.map((department) => (
                        <option key={department.id} value={department.id}>
                            {department.departmentName}
                        </option>
                    ))}
                </select>
                {errors.departmentId && (
                    <p className="mt-1 text-sm text-red-600">{errors.departmentId}</p>
                )}
            </div>

            <div>
                <select
                    name="positionId"
                    value={form.positionId}
                    onChange={onChange}
                    className={getInputClass(!!errors.positionId)}
                >
                    <option value="">Select Position</option>
                    {positions.map((position) => (
                        <option key={position.id} value={position.id}>
                            {position.name}
                        </option>
                    ))}
                </select>
                {errors.positionId && (
                    <p className="mt-1 text-sm text-red-600">{errors.positionId}</p>
                )}
            </div>

            <div>
                <select
                    name="role"
                    value={form.role}
                    onChange={onChange}
                    className={getInputClass(!!errors.role)}
                >
                    <option value="ROLE_USER">ROLE_USER</option>
                    <option value="ROLE_ADMIN">ROLE_ADMIN</option>
                </select>
                {errors.role && (
                    <p className="mt-1 text-sm text-red-600">{errors.role}</p>
                )}
            </div>

            <label className="flex items-center gap-3 rounded-2xl border border-slate-300 px-4 py-3 text-sm text-slate-700">
                <input
                    type="checkbox"
                    name="isActive"
                    checked={form.isActive}
                    onChange={onChange}
                />
                Is Active
            </label>
        </div>
    );

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-4 rounded-3xl bg-white p-6 shadow-sm xl:flex-row xl:items-center xl:justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">Employees</h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Manage employees, salary calculation and birthday information.
                    </p>
                </div>

                <div className="flex flex-wrap gap-3">
                    <button
                        onClick={() => setIsNetSalaryOpen(true)}
                        className="flex items-center gap-2 rounded-2xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                    >
                        <Calculator size={18} />
                        Net Salary
                    </button>

                    <button
                        onClick={handleOpenBirthdays}
                        className="flex items-center gap-2 rounded-2xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                    >
                        <Cake size={18} />
                        Birthdays This Month
                    </button>

                    <button
                        onClick={() => setIsCreateOpen(true)}
                        className="flex items-center gap-2 rounded-2xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
                    >
                        <Plus size={18} />
                        Add Employee
                    </button>
                </div>
            </div>

            <div className="rounded-3xl bg-white p-6 shadow-sm">
                <div className="mb-6 flex items-center gap-3 rounded-2xl border border-slate-200 px-4 py-3">
                    <Search size={18} className="text-slate-400" />
                    <input
                        type="text"
                        placeholder="Search employee..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
                    />
                </div>

                {loading ? (
                    <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-12 text-center">
                        <p className="text-lg font-medium text-slate-700">Loading employees...</p>
                    </div>
                ) : errorMessage ? (
                    <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
                        <p className="font-medium text-red-600">{errorMessage}</p>
                    </div>
                ) : filteredEmployees.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-12 text-center">
                        <h3 className="text-xl font-semibold text-slate-800">No employees found</h3>
                        <p className="mt-2 text-sm text-slate-500">
                            Try another search or create a new employee.
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto rounded-2xl border border-slate-200">
                        <table className="min-w-full divide-y divide-slate-200">
                            <thead className="bg-slate-50">
                                <tr>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">
                                        ID
                                    </th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">
                                        Full Name
                                    </th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">
                                        Email
                                    </th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">
                                        Department
                                    </th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">
                                        Position
                                    </th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">
                                        Role
                                    </th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">
                                        Status
                                    </th>
                                    <th className="px-6 py-4 text-right text-sm font-semibold text-slate-700">
                                        Actions
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-200 bg-white">
                                {filteredEmployees.map((employee) => (
                                    <tr key={employee.id} className="hover:bg-slate-50">
                                        <td className="px-6 py-4 text-sm text-slate-600">
                                            {employee.id}
                                        </td>
                                        <td className="px-6 py-4 text-sm font-medium text-slate-900">
                                            {employee.firstName} {employee.lastName}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-slate-600">
                                            {employee.email}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-slate-600">
                                            {employee.departmentName}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-slate-600">
                                            {employee.positionName}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-slate-600">
                                            {employee.role}
                                        </td>
                                        <td className="px-6 py-4 text-sm">
                                            <span
                                                className={`rounded-full px-3 py-1 text-xs font-semibold ${employee.isActive
                                                    ? "bg-green-100 text-green-700"
                                                    : "bg-red-100 text-red-700"
                                                    }`}
                                            >
                                                {employee.isActive ? "Active" : "Inactive"}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex justify-end gap-2">
                                                <button
                                                    onClick={() => handleEditClick(employee)}
                                                    className="rounded-xl border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-100"
                                                >
                                                    <Pencil size={16} />
                                                </button>

                                                <button
                                                    onClick={() => handleDeleteEmployee(employee.id)}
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
                    <div className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-3xl bg-white p-6 shadow-xl">
                        <div className="mb-4 flex items-center justify-between">
                            <div>
                                <h2 className="text-2xl font-bold text-slate-900">Create Employee</h2>
                                <p className="mt-1 text-sm text-slate-500">
                                    Add a new employee to the system.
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

                        <div className="mt-5">
                            {renderForm(createForm, createErrors, handleCreateChange)}
                        </div>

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
                                onClick={handleCreateEmployee}
                                className="rounded-2xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
                            >
                                Create
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {editingEmployee && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 px-4 py-6">
                    <div className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-3xl bg-white p-6 shadow-xl">
                        <div className="mb-4 flex items-center justify-between">
                            <div>
                                <h2 className="text-2xl font-bold text-slate-900">Edit Employee</h2>
                                <p className="mt-1 text-sm text-slate-500">
                                    Update employee information.
                                </p>
                            </div>

                            <button
                                onClick={() => {
                                    setEditingEmployee(null);
                                    setEditForm(initialForm);
                                    setEditErrors({});
                                }}
                                className="rounded-xl p-2 text-slate-500 hover:bg-slate-100"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <div className="mt-5">
                            {renderForm(editForm, editErrors, handleEditChange, true)}
                        </div>

                        <div className="mt-6 flex justify-end gap-3">
                            <button
                                onClick={() => {
                                    setEditingEmployee(null);
                                    setEditForm(initialForm);
                                    setEditErrors({});
                                }}
                                className="rounded-2xl border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                            >
                                Cancel
                            </button>

                            <button
                                onClick={handleUpdateEmployee}
                                className="rounded-2xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
                            >
                                Save
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {isNetSalaryOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 px-4">
                    <div className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-xl">
                        <div className="mb-4 flex items-center justify-between">
                            <div>
                                <h2 className="text-2xl font-bold text-slate-900">
                                    Net Salary Calculator
                                </h2>
                                <p className="mt-1 text-sm text-slate-500">
                                    Calculate net salary from gross salary.
                                </p>
                            </div>

                            <button
                                onClick={() => {
                                    setIsNetSalaryOpen(false);
                                    setGrossSalary("");
                                    setNetSalaryResult(null);
                                }}
                                className="rounded-xl p-2 text-slate-500 hover:bg-slate-100"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <div className="mt-5">
                            <label className="mb-2 block text-sm font-medium text-slate-700">
                                Gross Salary
                            </label>
                            <input
                                type="number"
                                value={grossSalary}
                                onChange={(e) => setGrossSalary(e.target.value)}
                                placeholder="Enter gross salary"
                                className="w-full rounded-2xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
                            />
                        </div>

                        <div className="mt-5">
                            <button
                                onClick={handleCalculateNetSalary}
                                className="w-full rounded-2xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
                            >
                                {netSalaryLoading ? "Calculating..." : "Calculate"}
                            </button>
                        </div>

                        {netSalaryResult !== null && (
                            <div className="mt-5 rounded-2xl bg-green-50 p-4 text-center">
                                <p className="text-sm text-slate-600">Net Salary Result</p>
                                <p className="mt-2 text-3xl font-bold text-green-700">
                                    {netSalaryResult}
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {isBirthdaysOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 px-4 py-6">
                    <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 shadow-xl">
                        <div className="mb-4 flex items-center justify-between">
                            <div>
                                <h2 className="text-2xl font-bold text-slate-900">
                                    Birthdays This Month
                                </h2>
                                <p className="mt-1 text-sm text-slate-500">
                                    Employees whose birthdays are in the current month.
                                </p>
                            </div>

                            <button
                                onClick={() => {
                                    setIsBirthdaysOpen(false);
                                    setBirthdays([]);
                                }}
                                className="rounded-xl p-2 text-slate-500 hover:bg-slate-100"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        {birthdaysLoading ? (
                            <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-12 text-center">
                                <p className="text-lg font-medium text-slate-700">
                                    Loading birthdays...
                                </p>
                            </div>
                        ) : birthdays.length === 0 ? (
                            <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-12 text-center">
                                <h3 className="text-xl font-semibold text-slate-800">
                                    No birthdays this month
                                </h3>
                                <p className="mt-2 text-sm text-slate-500">
                                    No employee birthday information found for this month.
                                </p>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {birthdays.map((item) => (
                                    <div
                                        key={item.employeeId}
                                        className="rounded-2xl border border-slate-200 bg-slate-50 p-4"
                                    >
                                        <div className="flex items-start justify-between gap-4">
                                            <div>
                                                <h3 className="text-lg font-bold text-slate-900">
                                                    {item.fullName}
                                                </h3>
                                                <p className="mt-1 text-sm text-slate-500">
                                                    Doğum tarixi: {item.birthDate}
                                                </p>
                                                <p className="mt-1 text-sm text-slate-700">
                                                    Bu il {item.age} yaşı tamam olur
                                                </p>
                                            </div>

                                            <span
                                                className={`rounded-full px-3 py-1 text-xs font-semibold ${item.ageCategory === "QIZIL_YUBILEY"
                                                    ? "bg-yellow-100 text-yellow-700"
                                                    : item.ageCategory === "GUMUS_YUBILEY"
                                                        ? "bg-gray-200 text-gray-700"
                                                        : "bg-blue-100 text-blue-700"
                                                    }`}
                                            >
                                                {item.ageCategory === "QIZIL_YUBILEY"
                                                    ? "Qızıl yubiley"
                                                    : item.ageCategory === "GUMUS_YUBILEY"
                                                        ? "Gümüş yubiley"
                                                        : "Adi yaş"}
                                            </span>
                                        </div>

                                        <p className="mt-3 text-sm font-medium text-slate-700">
                                            {item.message}
                                        </p>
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

export default EmployeeListPage;