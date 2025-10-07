export interface User {
  id: string;
  email: string;
  name: string;
  password?: string;
  googleId?: string;
  githubId?: string;
  appleId?: string;
  emailVerified: boolean;
  avatar?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  loginWithGoogle: () => void;
  loginWithGitHub: () => void;
  loginWithApple: () => void;
  logout: () => void;
  loading: boolean;
  signup: (email: string, password: string, name: string) => Promise<void>;
  verifyEmail: (token: string) => Promise<void>;
  forgotPassword: (email: string) => Promise<void>;
  resetPassword: (token: string, password: string) => Promise<void>;
}

export interface LoginResponse {
  success: boolean;
  message?: string;
  user?: User;
}

export interface SignupResponse {
  success: boolean;
  message?: string;
  user?: User;
}

export interface EmailVerificationResponse {
  success: boolean;
  message?: string;
}

export interface PasswordResetResponse {
  success: boolean;
  message?: string;
} 