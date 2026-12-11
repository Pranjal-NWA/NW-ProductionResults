
import type { ProblemDetails } from '../types/auth';

const AUTH_API_URL = import.meta.env.VITE_AUTH_API_URL?.replace(/\/+$/, '');
const PRODUCT_API_URL = import.meta.env.VITE_PRODUCT_API_URL?.replace(/\/+$/, '');

if (!AUTH_API_URL) {
    console.warn(
        'VITE_AUTH_API_URL is not configured. Add it to your .env file.',
    );
}

if (!PRODUCT_API_URL) {
    console.warn(
        'VITE_PRODUCT_API_URL is not configured. Add it to your .env file.',
    );
}

export type ApiService = 'auth' | 'products';

const API_URLS: Record<ApiService, string | undefined> = {
    auth: AUTH_API_URL,
    products: PRODUCT_API_URL,
};

export class ApiError extends Error {
    constructor(
        message: string,
        public readonly status: number,
        public readonly problem?: ProblemDetails,
    ) {
        super(message);
        this.name = 'ApiError';
    }
}

let refreshPromise: Promise<boolean> | null = null;

function getApiUrl(service: ApiService): string {
    const url = API_URLS[service];

    if (!url) {
        throw new Error(`${service} API URL is not configured.`);
    }

    return url;
}

function isAuthEndpoint(path: string) {
    return (
        path === '/auth/login' ||
        path === '/auth/signup' ||
        path === '/auth/refresh' ||
        path === '/auth/logout'
    );
}

async function parseProblemDetails(
    response: Response,
): Promise<ProblemDetails | undefined> {
    const contentType = response.headers.get('content-type') ?? '';

    const isJson =
        contentType.includes('application/json') ||
        contentType.includes('application/problem+json');

    if (!isJson) {
        return undefined;
    }

    try {
        return (await response.json()) as ProblemDetails;
    } catch {
        return undefined;
    }
}

async function refreshSession(): Promise<boolean> {
    if (refreshPromise) {
        return refreshPromise;
    }

    refreshPromise = fetch(
        `${getApiUrl('auth')}/auth/refresh`,
        {
            method: 'POST',
            credentials: 'include',
        },
    )
        .then((response) => response.ok)
        .catch(() => false)
        .finally(() => {
            refreshPromise = null;
        });

    return refreshPromise;
}

function notifySessionExpired() {
    window.dispatchEvent(new Event('auth:session-expired'));
}

export async function request<T>(
    path: string,
    init: RequestInit = {},
    retryAfterRefresh = true,
    service: ApiService = 'auth',
): Promise<T> {
    // Build headers without losing existing custom headers.
    const headers = new Headers(init.headers);

    if (init.body instanceof FormData) {
        // Let the browser set multipart/form-data and its boundary.
        headers.delete('Content-Type');
    } else if (!headers.has('Content-Type')) {
        // Preserve JSON as the default for normal API requests.
        headers.set('Content-Type', 'application/json');
    }

    const response = await fetch(
        `${getApiUrl(service)}${path}`,
        {
            ...init,
            credentials: 'include',
            headers,
        },
    );

    if (
        response.status === 401 &&
        retryAfterRefresh &&
        !isAuthEndpoint(path)
    ) {
        const refreshed = await refreshSession();

        if (refreshed) {
            return request<T>(
                path,
                init,
                false,
                service,
            );
        }

        notifySessionExpired();
    }

    if (!response.ok) {
        const problem = await parseProblemDetails(response);

        const message =
            problem?.detail ??
            problem?.title ??
            'Something went wrong. Please try again.';

        throw new ApiError(
            message,
            response.status,
            problem,
        );
    }

    if (response.status === 204) {
        return undefined as T;
    }

    const contentType =
        response.headers.get('content-type') ?? '';

    if (!contentType.includes('application/json')) {
        return undefined as T;
    }

    return (await response.json()) as T;
}
