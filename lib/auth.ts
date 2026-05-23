import { apiRequest } from "./api";
import type {
  RegisterRequest,
  RegisterResponse,
  LoginRequest,
  LoginResponse,
  UserProfileResponse,
  UpdateProfileRequest,
  HealthResponse,
} from "../types/api";

export const authApi = {
  async register(data: RegisterRequest): Promise<RegisterResponse> {
    return apiRequest<RegisterResponse>("/authentication/user", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  async login(data: LoginRequest): Promise<LoginResponse> {
    const response = await apiRequest<LoginResponse>("/authentication/token", {
      method: "POST",
      body: JSON.stringify(data),
    });

    if (!response || !response.token) {
      throw new Error("Invalid response from login API: missing token");
    }

    return response;
  },

  async getProfile(token?: string): Promise<UserProfileResponse> {
    return apiRequest<UserProfileResponse>("/users/profile", {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
  },

  async updateProfile(token: string, data: UpdateProfileRequest): Promise<void> {
    return apiRequest<void>("/users/profile", {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    });
  },

  async activateAccount(code: string, token: string): Promise<void> {
    return apiRequest<void>("/users/activate", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ code }),
    });
  },

  async requestEmailChange(email: string, token: string): Promise<void> {
    return apiRequest<void>("/users/email/request", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ email }),
    });
  },

  async confirmEmailChange(verificationToken: string, authToken: string): Promise<void> {
    return apiRequest<void>("/users/email/confirm", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({ token: verificationToken }),
    });
  },

  async checkActivationStatus(token: string): Promise<{ status: string; is_activated: boolean }> {
    return apiRequest<{ status: string; is_activated: boolean }>("/users/activation-status", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  },

  async resendActivationEmail(token: string): Promise<void> {
    return apiRequest<void>("/users/email/resend", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  },

  async logout(token?: string): Promise<void> {
    return apiRequest<void>("/users/logout", {
      method: "POST",
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
  },
};

export const healthApi = {
  async check(): Promise<HealthResponse> {
    return apiRequest<HealthResponse>("/health");
  },
};
