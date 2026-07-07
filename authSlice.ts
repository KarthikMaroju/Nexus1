import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { UserResponse } from "../../types/auth.types";

interface AuthState {
  user: UserResponse | null;
  accessToken: string | null;
  isInitializing: boolean;
}

const initialState: AuthState = {
  user: null,
  accessToken: null,
  // true until the app has attempted a silent refresh on load, so
  // ProtectedRoute doesn't redirect to /login before we even know
  // whether the httpOnly refresh cookie is valid.
  isInitializing: true,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    credentialsReceived(state, action: PayloadAction<{ user: UserResponse; accessToken: string }>) {
      state.user = action.payload.user;
      state.accessToken = action.payload.accessToken;
      state.isInitializing = false;
    },
    accessTokenRefreshed(state, action: PayloadAction<{ accessToken: string }>) {
      state.accessToken = action.payload.accessToken;
    },
    sessionCleared(state) {
      state.user = null;
      state.accessToken = null;
      state.isInitializing = false;
    },
    initializationFinished(state) {
      state.isInitializing = false;
    },
  },
});

export const { credentialsReceived, accessTokenRefreshed, sessionCleared, initializationFinished } =
  authSlice.actions;

export default authSlice.reducer;
