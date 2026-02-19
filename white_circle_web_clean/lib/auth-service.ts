import { USE_MOCK } from "./config";
import { auth, db } from "./firebase";
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, onAuthStateChanged, User } from "firebase/auth";
import { doc, setDoc, getDoc } from "firebase/firestore";

// Mock User Interface
export interface AppUser {
    uid: string;
    email: string | null;
    displayName?: string | null;
    role?: string;
}

// Mock State
let mockCurrentUser: AppUser | null = null;
const observers: ((user: AppUser | null) => void)[] = [];

// Mock Helpers
const notifyObservers = () => {
    observers.forEach((cb) => cb(mockCurrentUser));
};

export const AuthService = {
    subscribe: (callback: (user: AppUser | null) => void) => {
        if (USE_MOCK) {
            observers.push(callback);
            // Check local storage for session
            const stored = localStorage.getItem("mock_user");
            if (stored) {
                mockCurrentUser = JSON.parse(stored);
                callback(mockCurrentUser);
            } else {
                callback(null);
            }
            return () => {
                const index = observers.indexOf(callback);
                if (index > -1) observers.splice(index, 1);
            };
        } else {
            return onAuthStateChanged(auth, (firebaseUser) => {
                callback(firebaseUser ? { ...firebaseUser, role: undefined } : null);
            });
        }
    },

    login: async (email: string, password: string): Promise<AppUser> => {
        if (USE_MOCK) {
            // Simulate network delay
            await new Promise(r => setTimeout(r, 800));

            // Check "db" (localStorage)
            const users = JSON.parse(localStorage.getItem("mock_db_users") || "{}");
            const user = Object.values(users).find((u: any) => u.email === email && u.password === password) as any;

            if (user) {
                mockCurrentUser = { uid: user.uid, email: user.email, role: user.role, displayName: user.name };
                localStorage.setItem("mock_user", JSON.stringify(mockCurrentUser));
                notifyObservers();
                return mockCurrentUser!;
            }
            throw new Error("Invalid demo credentials.");
        } else {
            const result = await signInWithEmailAndPassword(auth, email, password);
            return { ...result.user, role: undefined };
        }
    },

    register: async (email: string, password: string, name: string, role: string): Promise<AppUser> => {
        if (USE_MOCK) {
            await new Promise(r => setTimeout(r, 800));
            const uid = "user_" + Date.now();
            const newUser = { uid, email, password, name, role };

            const users = JSON.parse(localStorage.getItem("mock_db_users") || "{}");
            users[uid] = newUser;
            localStorage.setItem("mock_db_users", JSON.stringify(users));

            mockCurrentUser = { uid, email, role, displayName: name };
            localStorage.setItem("mock_user", JSON.stringify(mockCurrentUser));
            notifyObservers();
            return mockCurrentUser!;
        } else {
            const result = await createUserWithEmailAndPassword(auth, email, password);
            // Separate DB call typically handled by caller, but we can do it here if standardizing
            await setDoc(doc(db, "users", result.user.uid), {
                email, name, role, createdAt: new Date()
            });
            return { ...result.user, role: undefined };
        }
    },

    logout: async () => {
        if (USE_MOCK) {
            mockCurrentUser = null;
            localStorage.removeItem("mock_user");
            notifyObservers();
        } else {
            await signOut(auth);
        }
    },

    getUserRole: async (uid: string): Promise<string | null> => {
        if (USE_MOCK) {
            if (mockCurrentUser && mockCurrentUser.uid === uid) return mockCurrentUser.role || null;
            const users = JSON.parse(localStorage.getItem("mock_db_users") || "{}");
            return users[uid]?.role || null;
        } else {
            const snap = await getDoc(doc(db, "users", uid));
            return snap.exists() ? snap.data().role : null;
        }
    }
};
