import { create } from "zustand"
import axiosInstance from "../lib/axios.js";
import toast from "react-hot-toast";
import { io } from "socket.io-client";

const BASE_URL = "http://localhost:5001";

export const useAuthStore = create((set, get) => ({
    authUser: null,
    isCheckingAuth: true,
    isLoggingIn: false,
    isUpdating: false,
    isSigningUp: false,
    isUpdatingProfile: false,
    onlineUsers: [],
    socket: null,

    checkAuth: async () => {
        try {
            const res = await axiosInstance.get("/auth/check");
            set({ authUser: res.data });
            get().connectSocket();
        }
        catch (err) {
            set({ authUser: null });
            console.log("error in check auth");
        }
        finally {
            set({ isCheckingAuth: false })
        }
    },
    signUp: async (data) => {
        set({ isSigningUp: true });
        try {
            const res = await axiosInstance.post("/auth/signup", data);
            set({ authUser: res.data });
            get().connectSocket();
            toast.success("Account created successfully");
        }
        catch (err) {
            toast.error(err.response.data.message);
        }
        finally {
            set({ isSigningUp: false });
        }
    },
    logOut: async () => {
        try {
            await axiosInstance.post("/auth/logout");
            set({ authUser: null });
            get().disconnectSocket();
            toast.success("Logout successfully");
        }
        catch (err) {
            toast.error(err.response.data.message);
        }
    },
    login: async (data) => {
        set({isLoggingIn: true});
        try {
            const res = await axiosInstance.post("/auth/login", data);
            set({ authUser: res.data });
            toast.success("User Login successfully");
            get().connectSocket();
        }
        catch (err) {
            toast.error(err.response.data.message);
        }
        finally {
            set({isLoggingIn: false});
        }
    },
    updateProfile: async (data) => {
        set({isUpdatingProfile: true});
        try {
            const res = await axiosInstance.post("/auth/update-profile", data);
            set({authUser: res.data});
            toast.success("Profile updated successfully");
        } catch (error) {
            toast.error(err.response.data.message);
        }
        finally {
            set({isUpdatingProfile: false});
        }
    },

    connectSocket: async (params) => {
        const {authUser} = get();
        if(!authUser || get().socket?.connected) return;

        const socket = io(BASE_URL, {
            query: {
                userId: authUser._id
            }
        });
        socket.connect();

        set({socket: socket});
        socket.on("getOnlineUsers", (userIds) => {
            set({ onlineUsers: userIds});
        });
    },

    disconnectSocket: () => {
        if(get().socket?.connected) {
            get().socket?.disconnect();
            set({socket: null});
        }
    }

}))