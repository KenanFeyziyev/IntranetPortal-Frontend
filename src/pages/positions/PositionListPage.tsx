import { useEffect, useState } from "react";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import {
    createPosition,
    deletePosition,
    getAllPositions,
    updatePosition,
} from "../../api/positionApi";
import type { PositionResponse } from "../../types/position";

const PositionListPage = () => {
    const [positions, setPositions] = useState<PositionResponse[]>([]);
    const [filteredPositions, setFilteredPositions] = useState<PositionResponse[]>([]);
    const [loading, setLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState("");
    const [search, setSearch] = useState("");

    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [newPositionName, setNewPositionName] = useState("");

    const [editingPosition, setEditingPosition] = useState<PositionResponse | null>(null);
    const [editPositionName, setEditPositionName] = useState("");

    const fetchPositions = async () => {
        try {
            setLoading(true);
            setErrorMessage("");
            const data = await getAllPositions();
            setPositions(data);
            setFilteredPositions(data);
        } catch (error: any) {
            setErrorMessage(
                error?.response?.data?.message || "Failed to load positions."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPositions();
    }, []);

    useEffect(() => {
        const filtered = positions.filter((position) =>
            position.name.toLowerCase().includes(search.toLowerCase())
        );
        setFilteredPositions(filtered);
    }, [search, positions]);

    const handleCreatePosition = async () => {
        if (!newPositionName.trim()) return;

        try {
            await createPosition({ name: newPositionName });
            setNewPositionName("");
            setIsCreateOpen(false);
            await fetchPositions();
        } catch (error: any) {
            alert(error?.response?.data?.message || "Failed to create position.");
        }
    };

    const handleEditClick = (position: PositionResponse) => {
        setEditingPosition(position);
        setEditPositionName(position.name);
    };

    const handleUpdatePosition = async () => {
        if (!editingPosition || !editPositionName.trim()) return;

        try {
            await updatePosition(editingPosition.id, {
                name: editPositionName,
            });
            setEditingPosition(null);
            setEditPositionName("");
            await fetchPositions();
        } catch (error: any) {
            alert(error?.response?.data?.message || "Failed to update position.");
        }
    };

    const handleDeletePosition = async (id: number) => {
        const confirmed = window.confirm("Are you sure you want to delete this position?");
        if (!confirmed) return;

        try {
            await deletePosition(id);
            await fetchPositions();
        } catch (error: any) {
            alert(error?.response?.data?.message || "Failed to delete position.");
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-4 rounded-3xl bg-white p-6 shadow-sm md:flex-row md:items-center md:justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">Positions</h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Manage employee position titles.
                    </p>
                </div>

                <button
                    onClick={() => setIsCreateOpen(true)}
                    className="flex items-center gap-2 rounded-2xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
                >
                    <Plus size={18} />
                    Add Position
                </button>
            </div>

            <div className="rounded-3xl bg-white p-6 shadow-sm">
                <div className="mb-6 flex items-center gap-3 rounded-2xl border border-slate-200 px-4 py-3">
                    <Search size={18} className="text-slate-400" />
                    <input
                        type="text"
                        placeholder="Search position..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
                    />
                </div>

                {loading ? (
                    <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-12 text-center">
                        <p className="text-lg font-medium text-slate-700">Loading positions...</p>
                    </div>
                ) : errorMessage ? (
                    <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
                        <p className="font-medium text-red-600">{errorMessage}</p>
                    </div>
                ) : filteredPositions.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-12 text-center">
                        <h3 className="text-xl font-semibold text-slate-800">No positions found</h3>
                        <p className="mt-2 text-sm text-slate-500">
                            Try another search or create a new position.
                        </p>
                    </div>
                ) : (
                    <div className="overflow-hidden rounded-2xl border border-slate-200">
                        <table className="min-w-full divide-y divide-slate-200">
                            <thead className="bg-slate-50">
                                <tr>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">ID</th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">
                                        Position Name
                                    </th>
                                    <th className="px-6 py-4 text-right text-sm font-semibold text-slate-700">
                                        Actions
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-200 bg-white">
                                {filteredPositions.map((position) => (
                                    <tr key={position.id} className="hover:bg-slate-50">
                                        <td className="px-6 py-4 text-sm text-slate-600">{position.id}</td>
                                        <td className="px-6 py-4 text-sm font-medium text-slate-900">
                                            {position.name}
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex justify-end gap-2">
                                                <button
                                                    onClick={() => handleEditClick(position)}
                                                    className="rounded-xl border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-100"
                                                >
                                                    <Pencil size={16} />
                                                </button>

                                                <button
                                                    onClick={() => handleDeletePosition(position.id)}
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
                        <h2 className="text-2xl font-bold text-slate-900">Create Position</h2>
                        <p className="mt-1 text-sm text-slate-500">Add a new position to the system.</p>

                        <div className="mt-5">
                            <label className="mb-2 block text-sm font-medium text-slate-700">
                                Position Name
                            </label>
                            <input
                                type="text"
                                value={newPositionName}
                                onChange={(e) => setNewPositionName(e.target.value)}
                                className="w-full rounded-2xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
                                placeholder="Enter position name"
                            />
                        </div>

                        <div className="mt-6 flex justify-end gap-3">
                            <button
                                onClick={() => {
                                    setIsCreateOpen(false);
                                    setNewPositionName("");
                                }}
                                className="rounded-2xl border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                            >
                                Cancel
                            </button>

                            <button
                                onClick={handleCreatePosition}
                                className="rounded-2xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
                            >
                                Create
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {editingPosition && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 px-4">
                    <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-xl">
                        <h2 className="text-2xl font-bold text-slate-900">Edit Position</h2>
                        <p className="mt-1 text-sm text-slate-500">Update position information.</p>

                        <div className="mt-5">
                            <label className="mb-2 block text-sm font-medium text-slate-700">
                                Position Name
                            </label>
                            <input
                                type="text"
                                value={editPositionName}
                                onChange={(e) => setEditPositionName(e.target.value)}
                                className="w-full rounded-2xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
                                placeholder="Enter position name"
                            />
                        </div>

                        <div className="mt-6 flex justify-end gap-3">
                            <button
                                onClick={() => {
                                    setEditingPosition(null);
                                    setEditPositionName("");
                                }}
                                className="rounded-2xl border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                            >
                                Cancel
                            </button>

                            <button
                                onClick={handleUpdatePosition}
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

export default PositionListPage;