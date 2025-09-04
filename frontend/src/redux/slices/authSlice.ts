import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export type Role = "student" | "admin";

export interface AuthUser {
  _id: string;
  name: string;
  email: string;
  role: Role;
}

interface AuthState {
  token: string | null;
  user: AuthUser | null;
  loading: boolean;
}

const persisted = typeof window !== "undefined" ? localStorage.getItem("auth") : null;
const initial: AuthState = persisted ? JSON.parse(persisted) : { token: null, user: null, loading: false };

const authSlice = createSlice({
  name: "auth",
  initialState: initial,
  reducers: {
    setAuth: (state, action: PayloadAction<{ token: string; user: AuthUser }>) => {
      state.token = action.payload.token;
      state.user = action.payload.user;
      localStorage.setItem("auth", JSON.stringify({ token: state.token, user: state.user, loading: false }));
    },
    logout: (state) => {
      state.token = null;
      state.user = null;
      localStorage.removeItem("auth");
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
      localStorage.setItem("auth", JSON.stringify(state));
    },
  },
});

export const { setAuth, logout, setLoading } = authSlice.actions;
export default authSlice.reducer;
