import { request } from './http';
import type { AuthUser, LoginRequest, SignupRequest } from '../types/auth';

export function login(payload: LoginRequest) {
  return request<AuthUser>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function signup(payload: SignupRequest) {
  return request<AuthUser>('/auth/signup', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function getCurrentUser() {
  return request<AuthUser>('/users/me');
}

export function logout() {
  return request<void>('/auth/logout', {
    method: 'POST',
  });
}