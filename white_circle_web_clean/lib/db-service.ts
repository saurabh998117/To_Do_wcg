import { USE_MOCK } from "./config";
import { db } from "./firebase";
import { collection, addDoc, getDocs, query, where, doc, updateDoc, deleteDoc, Timestamp } from "firebase/firestore";

export const DBService = {
    // Tasks
    createTask: async (taskData: any) => {
        if (USE_MOCK) {
            const tasks = JSON.parse(localStorage.getItem("mock_db_tasks") || "[]");
            const newTask = {
                id: "task_" + Date.now(),
                ...taskData,
                createdAt: { seconds: Date.now() / 1000 },
                deadline: { seconds: new Date(taskData.deadline).getTime() / 1000 }
            };
            tasks.push(newTask);
            localStorage.setItem("mock_db_tasks", JSON.stringify(tasks));
            return newTask;
        } else {
            await addDoc(collection(db, "tasks"), {
                ...taskData,
                deadline: Timestamp.fromDate(new Date(taskData.deadline)),
                createdAt: Timestamp.now()
            });
        }
    },

    getTasks: async (userUid?: string) => {
        if (USE_MOCK) {
            const tasks = JSON.parse(localStorage.getItem("mock_db_tasks") || "[]");
            if (userUid) {
                return tasks.filter((t: any) => t.assignedToId === userUid);
            }
            return tasks;
        } else {
            let q = query(collection(db, "tasks"));
            if (userUid) {
                q = query(collection(db, "tasks"), where("assignedToId", "==", userUid));
            }
            const snap = await getDocs(q);
            const list: any[] = [];
            snap.forEach(doc => list.push({ id: doc.id, ...doc.data() }));
            return list;
        }
    },

    updateTaskStatus: async (taskId: string, status: string) => {
        if (USE_MOCK) {
            const tasks = JSON.parse(localStorage.getItem("mock_db_tasks") || "[]");
            const idx = tasks.findIndex((t: any) => t.id === taskId);
            if (idx !== -1) {
                tasks[idx].status = status;
                if (status === 'Completed') tasks[idx].completedAt = { seconds: Date.now() / 1000 };
                localStorage.setItem("mock_db_tasks", JSON.stringify(tasks));
            }
        } else {
            const ref = doc(db, "tasks", taskId);
            await updateDoc(ref, {
                status: status,
                completedAt: status === 'Completed' ? Timestamp.now() : null
            });
        }
    },

    deleteTask: async (taskId: string) => {
        if (USE_MOCK) {
            let tasks = JSON.parse(localStorage.getItem("mock_db_tasks") || "[]");
            tasks = tasks.filter((t: any) => t.id !== taskId);
            localStorage.setItem("mock_db_tasks", JSON.stringify(tasks));
        } else {
            await deleteDoc(doc(db, "tasks", taskId));
        }
    },

    // Users
    getAllUsers: async () => {
        if (USE_MOCK) {
            const usersObj = JSON.parse(localStorage.getItem("mock_db_users") || "{}");
            return Object.values(usersObj).map((u: any) => ({ id: u.uid, ...u }));
        } else {
            const snap = await getDocs(collection(db, "users"));
            const list: any[] = [];
            snap.forEach(doc => list.push({ id: doc.id, ...doc.data() }));
            return list;
        }
    }
};
