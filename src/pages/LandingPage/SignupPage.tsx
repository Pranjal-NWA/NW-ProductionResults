import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

import { signup } from '../../api/auth';
import { AuthLayout } from '../../components/Auth/AuthLayout';
import { Divider } from '../../components/Auth/Divider';
import { FormField } from '../../components/Auth/FormField';
import {
  getApiErrorMessage,
  getValidationErrors,
} from '../../lib/problemDetails';

type FieldErrors = Record<string, string>;

export default function SignupPage() {
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [errors, setErrors] = useState<FieldErrors>({});
  const [apiError, setApiError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function validateForm(): FieldErrors {
    const validationErrors: FieldErrors = {};

    if (!fullName.trim()) {
      validationErrors.fullName = 'Full name is required.';
    }

    if (!email.trim()) {
      validationErrors.email = 'Email is required.';
    } else if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    ) {
      validationErrors.email = 'Please enter a valid email address.';
    }

    if (!password) {
      validationErrors.password = 'Password is required.';
    }

    if (!confirmPassword) {
      validationErrors.confirmPassword =
        'Please confirm your password.';
    } else if (password !== confirmPassword) {
      validationErrors.confirmPassword =
        'Passwords do not match.';
    }

    return validationErrors;
  }

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    setErrors({});
    setApiError('');

    // Client-side validation first.
    const clientErrors = validateForm();

    if (Object.keys(clientErrors).length > 0) {
      setErrors(clientErrors);
      return;
    }

    setSubmitting(true);

    try {
      await signup({
        fullName: fullName.trim(),
        email: email.trim(),
        password,
      });

      // Backend owns access/refresh cookies.
      // Do not read or store tokens in JavaScript.
      navigate('/login');
    } catch (error) {
      const backendFieldErrors =
        getValidationErrors(error);

      setErrors(backendFieldErrors);

      /*
       * If the backend returned field-level DataAnnotation
       * validation, display those under the fields.
       *
       * Otherwise display ProblemDetails / Identity errors
       * as a general API error.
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
        <h1>Create account</h1>
        <p>Join us and engineer what comes next.</p>
      </div>

      <form
        className="auth-form signup-form"
        onSubmit={handleSubmit}
      >
        <FormField
          label="Full name"
          placeholder="Your full name"
          value={fullName}
          onChange={setFullName}
          autoComplete="name"
          error={errors.fullName}
        />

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
          placeholder="Create a password"
          value={password}
          onChange={setPassword}
          autoComplete="new-password"
          error={errors.password}
        />

        <FormField
          label="Confirm password"
          type="password"
          placeholder="Repeat your password"
          value={confirmPassword}
          onChange={setConfirmPassword}
          autoComplete="new-password"
          error={errors.confirmPassword}
        />

        {apiError && (
          <div className="auth-error" role="alert">
            {apiError}
          </div>
        )}

        <button
          className="primary-button"
          type="submit"
          disabled={submitting}
        >
          <span>
            {submitting ? 'CREATING...' : 'SIGN UP'}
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
        Already have an account?{' '}
        <Link to="/login">Log in</Link>
      </p>
    </AuthLayout>
  );
}