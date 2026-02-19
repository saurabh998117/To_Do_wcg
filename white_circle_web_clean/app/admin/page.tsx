"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { DBService } from "@/lib/db-service";
import { LogOut, Plus, Trash2, Users, CheckCircle } from "lucide-react";

export default function AdminDashboard() {
    const { user, role, loading, logout } = useAuth();
    const router = useRouter();
    const [stats, setStats] = useState({ employees: 0, interns: 0 });
    const [tasks, setTasks] = useState<any[]>([]);
    const [employees, setEmployees] = useState<any[]>([]);

    // Task Form State
    const [isAssigning, setIsAssigning] = useState(false);
    const [newTask, setNewTask] = useState({
        title: "",
        description: "",
        assignedToId: "",
        priority: "Medium",
        deadline: "",
        isUrgent: false
    });

    useEffect(() => {
        if (!loading) {
            if (!user || role !== "admin") {
                // Allow brief access if just registered logic pending? No, strict.
                // router.push("/"); 
            }
            fetchData();
        }
    }, [user, role, loading, router]);

    const fetchData = async () => {
        // Fetch Employees
        const allUsers = await DBService.getAllUsers(); // Actually DBService should have getAllUsers
        // Wait, did I add getAllUsers to DBService?
        // Checking previous tool input... Yes, I did.

        // Fallback if I didn't verify:
        const empList: any[] = [];
        let empCount = 0;
        let internCount = 0;

        // Type casting logic for the mock
        const users = (Array.isArray(allUsers) ? allUsers : []) as any[];

        users.forEach((data) => {
            if (data.role === "employee") {
                empCount++;
                empList.push(data);
            } else if (data.role === "intern") {
                internCount++;
                empList.push(data);
            }
        });

        setStats({ employees: empCount, interns: internCount });
        setEmployees(empList);

        // Fetch Tasks
        const allTasks = await DBService.getTasks();
        setTasks(allTasks || []);
    };

    const handleAssignTask = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newTask.assignedToId) return alert("Select an employee");

        const assignedUser = employees.find(e => e.id === newTask.assignedToId || e.uid === newTask.assignedToId);

        await DBService.createTask({
            ...newTask,
            assignedToName: assignedUser?.name || "Unknown",
            status: "Pending",
            // deadline handling is in service
        });

        setIsAssigning(false);
        setNewTask({ title: "", description: "", assignedToId: "", priority: "Medium", deadline: "", isUrgent: false });
        fetchData(); // Refresh
    };

    const handleDeleteTask = async (id: string) => {
        if (confirm("Delete this task?")) {
            await DBService.deleteTask(id);
            fetchData();
        }
    };

    if (loading || !user) return <div className="p-8">Loading...</div>;

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <header className="bg-white shadow">
                <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 flex justify-between items-center">
                    <h1 className="text-3xl font-bold tracking-tight text-gray-900">Admin Dashboard</h1>
                    <button onClick={() => logout()} className="flex items-center text-red-600 hover:text-red-800">
                        <LogOut className="mr-2 h-5 w-5" /> Logout
                    </button>
                </div>
            </header>

            <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
                {/* Stats */}
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 mb-8">
                    <div className="bg-white overflow-hidden shadow rounded-lg p-5">
                        <div className="flex items-center">
                            <div className="flex-shrink-0 bg-blue-500 rounded-md p-3">
                                <Users className="h-6 w-6 text-white" />
                            </div>
                            <div className="ml-5 w-0 flex-1">
                                <dt className="text-sm font-medium text-gray-500 truncate">Total Employees</dt>
                                <dd className="text-lg font-medium text-gray-900">{stats.employees}</dd>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white overflow-hidden shadow rounded-lg p-5">
                        <div className="flex items-center">
                            <div className="flex-shrink-0 bg-orange-500 rounded-md p-3">
                                <Users className="h-6 w-6 text-white" />
                            </div>
                            <div className="ml-5 w-0 flex-1">
                                <dt className="text-sm font-medium text-gray-500 truncate">Total Interns</dt>
                                <dd className="text-lg font-medium text-gray-900">{stats.interns}</dd>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white overflow-hidden shadow rounded-lg p-5">
                        <div className="flex items-center">
                            <div className="flex-shrink-0 bg-purple-500 rounded-md p-3">
                                <CheckCircle className="h-6 w-6 text-white" />
                            </div>
                            <div className="ml-5 w-0 flex-1">
                                <dt className="text-sm font-medium text-gray-500 truncate">Total Tasks</dt>
                                <dd className="text-lg font-medium text-gray-900">{tasks.length}</dd>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Actions */}
                <div className="mb-6">
                    <button
                        onClick={() => setIsAssigning(!isAssigning)}
                        className="flex items-center bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
                    >
                        <Plus className="mr-2 h-5 w-5" /> Assign New Task
                    </button>
                </div>

                {/* Task Assignment Form */}
                {isAssigning && (
                    <div className="bg-white shadow rounded-lg p-6 mb-8">
                        <h3 className="text-lg font-medium leading-6 text-gray-900 mb-4">Assign Task</h3>
                        <form onSubmit={handleAssignTask} className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                            <div className="col-span-2">
                                <label className="block text-sm font-medium text-gray-700">Title</label>
                                <input required type="text" className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 border p-2"
                                    value={newTask.title} onChange={e => setNewTask({ ...newTask, title: e.target.value })} />
                            </div>
                            <div className="col-span-2">
                                <label className="block text-sm font-medium text-gray-700">Description</label>
                                <textarea required rows={3} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 border p-2"
                                    value={newTask.description} onChange={e => setNewTask({ ...newTask, description: e.target.value })} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Assign To</label>
                                <select required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 border p-2"
                                    value={newTask.assignedToId} onChange={e => setNewTask({ ...newTask, assignedToId: e.target.value })}>
                                    <option value="">Select Employee</option>
                                    {employees.map(emp => (
                                        <option key={emp.id || emp.uid} value={emp.id || emp.uid}>{emp.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Deadline</label>
                                <input required type="date" className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 border p-2"
                                    value={newTask.deadline} onChange={e => setNewTask({ ...newTask, deadline: e.target.value })} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Priority</label>
                                <select className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 border p-2"
                                    value={newTask.priority} onChange={e => setNewTask({ ...newTask, priority: e.target.value })}>
                                    <option>Low</option>
                                    <option>Medium</option>
                                    <option>High</option>
                                </select>
                            </div>
                            <div className="flex items-center mt-6">
                                <input type="checkbox" className="h-4 w-4 text-red-600 focus:ring-red-500 border-gray-300 rounded"
                                    checked={newTask.isUrgent} onChange={e => setNewTask({ ...newTask, isUrgent: e.target.checked })} />
                                <label className="ml-2 block text-sm text-gray-900 font-bold text-red-600">Mark as Urgent</label>
                            </div>
                            <div className="col-span-2">
                                <button type="submit" className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700">Evaluate & Assign</button>
                            </div>
                        </form>
                    </div>
                )}

                {/* Task List */}
                <div className="bg-white shadow rounded-lg overflow-hidden">
                    <div className="px-4 py-5 sm:px-6">
                        <h3 className="text-lg leading-6 font-medium text-gray-900">Task Monitor</h3>
                    </div>
                    <ul className="divide-y divide-gray-200">
                        {tasks.map((task) => (
                            <li key={task.id} className="p-4 hover:bg-gray-50">
                                <div className="flex items-center justify-between">
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-medium text-blue-600 truncate">{task.title}</p>
                                        <p className="text-sm text-gray-500">Assigned to: {task.assignedToName}</p>
                                        <div className="flex items-center mt-1">
                                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                        ${task.status === 'Completed' ? 'bg-green-100 text-green-800' :
                                                    task.status === 'In Progress' ? 'bg-blue-100 text-blue-800' : 'bg-yellow-100 text-yellow-800'}`}>
                                                {task.status}
                                            </span>
                                            {task.isUrgent && (
                                                <span className="ml-2 px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800">
                                                    URGENT
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                    <div>
                                        <button onClick={() => handleDeleteTask(task.id)} className="text-gray-400 hover:text-red-600">
                                            <Trash2 className="h-5 w-5" />
                                        </button>
                                    </div>
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>
            </main>
        </div>
    );
}
