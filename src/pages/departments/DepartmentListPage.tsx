import { useEffect, useState } from "react";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import {
    createDepartment,
    deleteDepartment,
    getAllDepartments,
    updateDepartment,
} from "../../api/departmentApi";
import type { DepartmentResponse } from "../../types/department";

const DepartmentListPage = () => {
    const [departments, setDepartments] = useState<DepartmentResponse[]>([]);
    const [filteredDepartments, setFilteredDepartments] = useState<DepartmentResponse[]>([]);
    const [loading, setLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState("");
    const [search, setSearch] = useState("");

    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [newDepartmentName, setNewDepartmentName] = useState("");

    const [editingDepartment, setEditingDepartment] = useState<DepartmentResponse | null>(null);
    const [editDepartmentName, setEditDepartmentName] = useState("");

    const fetchDepartments = async () => {
        try {
            setLoading(true);
            setErrorMessage("");
            const data = await getAllDepartments();
            setDepartments(data);
            setFilteredDepartments(data);
        } catch (error: any) {
            setErrorMessage(
                error?.response?.data?.message || "Failed to load departments."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDepartments();
    }, []);

    useEffect(() => {
        const filtered = departments.filter((department) =>
            department.departmentName.toLowerCase().includes(search.toLowerCase())
        );
        setFilteredDepartments(filtered);
    }, [search, departments]);

    const handleCreateDepartment = async () => {
        if (!newDepartmentName.trim()) return;

        try {
            await createDepartment({ departmentName: newDepartmentName });
            setNewDepartmentName("");
            setIsCreateOpen(false);
            await fetchDepartments();
        } catch (error: any) {
            alert(error?.response?.data?.message || "Failed to create department.");
        }
    };

    const handleEditClick = (department: DepartmentResponse) => {
        setEditingDepartment(department);
        setEditDepartmentName(department.departmentName);
    };

    const handleUpdateDepartment = async () => {
        if (!editingDepartment || !editDepartmentName.trim()) return;

        try {
            await updateDepartment(editingDepartment.id, {
                departmentName: editDepartmentName,
            });
            setEditingDepartment(null);
            setEditDepartmentName("");
            await fetchDepartments();
        } catch (error: any) {
            alert(error?.response?.data?.message || "Failed to update department.");
        }
    };

    const handleDeleteDepartment = async (id: number) => {
        const confirmed = window.confirm("Are you sure you want to delete this department?");
        if (!confirmed) return;

        try {
            await deleteDepartment(id);
            await fetchDepartments();
        } catch (error: any) {
            alert(error?.response?.data?.message || "Failed to delete department.");
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-4 rounded-3xl bg-white p-6 shadow-sm md:flex-row md:items-center md:justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">Departments</h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Manage departments and company structure.
                    </p>
                </div>

                <button
                    onClick={() => setIsCreateOpen(true)}
                    className="flex items-center gap-2 rounded-2xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
                >
                    <Plus size={18} />
                    Add Department
                </button>
            </div>

            <div className="rounded-3xl bg-white p-6 shadow-sm">
                <div className="mb-6 flex items-center gap-3 rounded-2xl border border-slate-200 px-4 py-3">
                    <Search size={18} className="text-slate-400" />
                    <input
                        type="text"
                        placeholder="Search department..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
                    />
                </div>

                {loading ? (
                    <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-12 text-center">
                        <p className="text-lg font-medium text-slate-700">Loading departments...</p>
                    </div>
                ) : errorMessage ? (
                    <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
                        <p className="font-medium text-red-600">{errorMessage}</p>
                    </div>
                ) : filteredDepartments.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-12 text-center">
                        <h3 className="text-xl font-semibold text-slate-800">No departments found</h3>
                        <p className="mt-2 text-sm text-slate-500">
                            Try another search or create a new department.
                        </p>
                    </div>
                ) : (
                    <div className="overflow-hidden rounded-2xl border border-slate-200">
                        <table className="min-w-full divide-y divide-slate-200">
                            <thead className="bg-slate-50">
                                <tr>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">ID</th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">
                                        Department Name
                                    </th>
                                    <th className="px-6 py-4 text-right text-sm font-semibold text-slate-700">
                                        Actions
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-200 bg-white">
                                {filteredDepartments.map((department) => (
                                    <tr key={department.id} className="hover:bg-slate-50">
                                        <td className="px-6 py-4 text-sm text-slate-600">{department.id}</td>
                                        <td className="px-6 py-4 text-sm font-medium text-slate-900">
                                            {department.departmentName}
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex justify-end gap-2">
                                                <button
                                                    onClick={() => handleEditClick(department)}
                                                    className="rounded-xl border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-100"
                                                >
                                                    <Pencil size={16} />
                                                </button>

                                                <button
                                                    onClick={() => handleDeleteDepartment(department.id)}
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
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 px-4">
                    <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-xl">
                        <h2 className="text-2xl font-bold text-slate-900">Create Department</h2>
                        <p className="mt-1 text-sm text-slate-500">Add a new department to the system.</p>

                        <div className="mt-5">
                            <label className="mb-2 block text-sm font-medium text-slate-700">
                                Department Name
                            </label>
                            <input
                                type="text"
                                value={newDepartmentName}
                                onChange={(e) => setNewDepartmentName(e.target.value)}
                                className="w-full rounded-2xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
                                placeholder="Enter department name"
                            />
                        </div>

                        <div className="mt-6 flex justify-end gap-3">
                            <button
                                onClick={() => {
                                    setIsCreateOpen(false);
                                    setNewDepartmentName("");
                                }}
                                className="rounded-2xl border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                            >
                                Cancel
                            </button>

                            <button
                                onClick={handleCreateDepartment}
                                className="rounded-2xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
                            >
                                Create
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {editingDepartment && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 px-4">
                    <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-xl">
                        <h2 className="text-2xl font-bold text-slate-900">Edit Department</h2>
                        <p className="mt-1 text-sm text-slate-500">Update department information.</p>

                        <div className="mt-5">
                            <label className="mb-2 block text-sm font-medium text-slate-700">
                                Department Name
                            </label>
                            <input
                                type="text"
                                value={editDepartmentName}
                                onChange={(e) => setEditDepartmentName(e.target.value)}
                                className="w-full rounded-2xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
                                placeholder="Enter department name"
                            />
                        </div>

                        <div className="mt-6 flex justify-end gap-3">
                            <button
                                onClick={() => {
                                    setEditingDepartment(null);
                                    setEditDepartmentName("");
                                }}
                                className="rounded-2xl border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                            >
                                Cancel
                            </button>

                            <button
                                onClick={handleUpdateDepartment}
                                className="rounded-2xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
                            >
                                Save
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default DepartmentListPage;