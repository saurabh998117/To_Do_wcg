"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { DBService } from "@/lib/db-service";
import { LogOut, Calendar, CheckSquare } from "lucide-react";

export default function EmployeeDashboard() {
    const { user, role, loading, logout } = useAuth();
    const router = useRouter();
    const [tasks, setTasks] = useState<any[]>([]);
    const [loadingTasks, setLoadingTasks] = useState(true);

    useEffect(() => {
        if (!loading) {
            if (!user || user.uid === "") {
                // router.push("/");
            }
            fetchTasks();
        }
    }, [user, loading]);

    const fetchTasks = async () => {
        if (!user) return;
        setLoadingTasks(true);
        const list = await DBService.getTasks(user.uid);
        setTasks(list || []);
        setLoadingTasks(false);
    };

    const updateStatus = async (taskId: string, newStatus: string) => {
        await DBService.updateTaskStatus(taskId, newStatus);
        fetchTasks();
    };

    const completedCount = tasks.filter(t => t.status === 'Completed').length;
    const pendingCount = tasks.filter(t => t.status !== 'Completed').length;
    const progress = tasks.length > 0 ? (completedCount / tasks.length) * 100 : 0;

    if (loading || !user) return <div className="p-8">Loading...</div>;

    return (
        <div className="min-h-screen bg-gray-50">
            <header className="bg-white shadow">
                <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 flex justify-between items-center">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight text-gray-900">Dashboard</h1>
                        <p className="text-sm text-gray-500">Welcome, {user.email}</p>
                    </div>
                    <button onClick={() => logout()} className="flex items-center text-gray-600 hover:text-gray-900">
                        <LogOut className="mr-2 h-5 w-5" /> Logout
                    </button>
                </div>
            </header>

            <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
                {/* Progress Card */}
                <div className="bg-gradient-to-r from-blue-600 to-blue-800 rounded-2xl p-6 text-white shadow-lg mb-8">
                    <div className="flex justify-between items-end mb-4">
                        <div>
                            <p className="text-blue-100">Your Progress</p>
                            <p className="text-3xl font-bold">{Math.round(progress)}%</p>
                        </div>
                        <div className="text-right">
                            <p className="text-2xl font-bold">{pendingCount}</p>
                            <p className="text-blue-100 text-sm">Remaining</p>
                        </div>
                    </div>
                    <div className="w-full bg-blue-900/50 rounded-full h-2">
                        <div className="bg-white h-2 rounded-full transition-all duration-500" style={{ width: `${progress}%` }}></div>
                    </div>
                </div>

                <h2 className="text-xl font-bold text-gray-900 mb-4">Assigned Tasks</h2>

                {loadingTasks ? (
                    <p>Loading tasks...</p>
                ) : tasks.length === 0 ? (
                    <p className="text-gray-500">No tasks assigned yet.</p>
                ) : (
                    <div className="grid gap-4 sm:grid-cols-1 lg:grid-cols-2">
                        {tasks.map((task) => (
                            <div key={task.id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                                <div className="flex justify-between items-start mb-2">
                                    <span className={`px-2 py-1 text-xs font-bold rounded uppercase 
                    ${task.priority === 'High' ? 'bg-red-100 text-red-700' :
                                            task.priority === 'Medium' ? 'bg-orange-100 text-orange-700' : 'bg-green-100 text-green-700'}`}>
                                        {task.priority}
                                    </span>
                                    {task.isUrgent && (
                                        <span className="px-2 py-1 text-xs font-bold rounded bg-red-600 text-white animate-pulse">
                                            URGENT
                                        </span>
                                    )}
                                </div>

                                <h3 className="text-lg font-bold text-gray-900 mb-1">{task.title}</h3>
                                <p className="text-gray-600 text-sm mb-4 line-clamp-2">{task.description}</p>

                                <div className="flex items-center text-gray-500 text-xs mb-4">
                                    <Calendar className="w-4 h-4 mr-1" />
                                    <span>
                                        Due: {
                                            task.deadline?.seconds ? new Date(task.deadline.seconds * 1000).toLocaleDateString() : 'N/A'
                                        }
                                    </span>
                                </div>

                                <div className="border-t pt-4 flex gap-2">
                                    {task.status === 'Pending' && (
                                        <button onClick={() => updateStatus(task.id, 'In Progress')}
                                            className="flex-1 bg-blue-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-blue-700">
                                            Start Task
                                        </button>
                                    )}
                                    {task.status === 'In Progress' && (
                                        <button onClick={() => updateStatus(task.id, 'Completed')}
                                            className="flex-1 bg-green-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-green-700">
                                            Mark Complete
                                        </button>
                                    )}
                                    {task.status === 'Completed' && (
                                        <div className="flex-1 text-center py-2 text-green-600 font-bold flex items-center justify-center">
                                            <CheckSquare className="w-5 h-5 mr-2" /> Completed
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
}
