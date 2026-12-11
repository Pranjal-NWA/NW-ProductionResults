export type ProblemDetails = {
  type?: string;
  title?: string;
  status?: number;
  detail?: string;
  instance?: string;


  errors?: Record<string, string[]> | string[];
};


export type UserRole = 'Admin' | 'User';

export type AuthUser = {
  id?: string;
  fullName?: string;
  email?: string;
  isVerified?: boolean;
  role?: UserRole;
  createdAt?: string;
};

export type LoginRequest = {
  email: string;
  password: string;
};

export type SignupRequest = {
  fullName: string;
  email: string;
  password: string;
};