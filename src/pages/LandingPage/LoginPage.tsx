import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

import { login } from '../../api/auth';
import { useAuth } from '../../context/AuthContext';
import { AuthLayout } from '../../components/Auth/AuthLayout';
import { Divider } from '../../components/Auth/Divider';
import { FormField } from '../../components/Auth/FormField';
import { useNotification } from "../../context/NotificationContext";
import {
  getApiErrorMessage,
  getValidationErrors,
} from '../../lib/problemDetails';

type FieldErrors = Record<string, string>;

export default function LoginPage() {
  const navigate = useNavigate();
  const { refreshUser } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [errors, setErrors] = useState<FieldErrors>({});
  const [apiError, setApiError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { showNotification } = useNotification();

  function validateForm(): FieldErrors {
    const validationErrors: FieldErrors = {};

    if (!email.trim()) {
      validationErrors.email = 'Email is required.';
    } else if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    ) {
      validationErrors.email =
        'Please enter a valid email address.';
    }

    if (!password) {
      validationErrors.password = 'Password is required.';
    }

    return validationErrors;
  }

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    // Clear previous errors.
    setErrors({});
    setApiError('');

    // Validate before making the API request.
    const clientErrors = validateForm();

    if (Object.keys(clientErrors).length > 0) {
      setErrors(clientErrors);
      return;
    }

    setSubmitting(true);

    try {
      /*
       * login() uses fetch() with:
       *
       * credentials: 'include'
       *
       * The backend sets the access_token and refresh_token
       * as HttpOnly cookies.
       *
       * We do NOT read or store those tokens in React.
       */
      await login({
        email: email.trim(),
        password,
      });

      await refreshUser();
      showNotification("Signed in successfully.");

      navigate("/", { replace: true });
    } catch (error) {
      /*
       * Handles ASP.NET Core DataAnnotation errors such as:
       *
       * Email:
       * ["The Email field is required."]
       *
       * Password:
       * ["The Password field is required."]
       */
      const backendFieldErrors =
        getValidationErrors(error);

      setErrors(backendFieldErrors);

      /*
       * If the backend did not return field-specific
       * validation errors, show the ProblemDetails message.
       *
       * Example:
       * "Invalid email or password."
       */
      if (Object.keys(backendFieldErrors).length === 0) {
        setApiError(getApiErrorMessage(error));
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout>
      <div className="auth-heading">
        <h1>Welcome</h1>
        <p>Sign in to continue to your account</p>
      </div>

      <form
        className="auth-form"
        onSubmit={handleSubmit}
      >
        <FormField
          label="Email"
          type="email"
          placeholder="you@company.com"
          value={email}
          onChange={setEmail}
          autoComplete="email"
          error={errors.email}
        />

        <FormField
          label="Password"
          type="password"
          placeholder="enter your password"
          value={password}
          onChange={setPassword}
          autoComplete="current-password"
          error={errors.password}
        />

        {/* <button
          type="button"
          className="forgot"
          onClick={() => {
            navigate('/forgot-password');
          }}
        >
          Forgot your password?
        </button> */}

        {apiError && (
          <div
            className="auth-error"
            role="alert"
          >
            {apiError}
          </div>
        )}

        <button
          className="primary-button"
          type="submit"
          disabled={submitting}
        >
          <span>
            {submitting ? 'LOGGING IN...' : 'LOGIN'}
          </span>

          {!submitting && (
            <ArrowRight
              size={25}
              strokeWidth={2.2}
            />
          )}
        </button>
      </form>

      <Divider />

      <p className="switch-copy">
        Don’t have an account?{' '}
        <Link to="/signup">Sign up</Link>
      </p>
    </AuthLayout>
  );
}