import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Button } from '../../../components/ui/Button.jsx';
import { TextField } from '../../../components/ui/TextField.jsx';
import { AuthSplitLayout } from '../components/AuthSplitLayout.jsx';
import { getApiError } from '../../../lib/http.js';
import { useAuth } from '../AuthContext.jsx';
import { loginSchema } from '../schema.js';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [serverError, setServerError] = useState('');
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  async function submit(values) {
    setServerError('');
    try {
      await login(values);
      navigate(location.state?.from?.pathname ?? '/dashboard', {
        replace: true,
      });
    } catch (error) {
      setServerError(getApiError(error).message);
    }
  }

  return (
    <AuthSplitLayout
      headline="Your game starts here."
      description="Sign in to manage your player profile, teams and tournaments."
    >
      <p className="text-sm font-semibold uppercase tracking-widest text-muted">
        K.K. Wagh Sports Portal
      </p>
      <h2 className="mt-2 text-4xl text-ink">Log in</h2>
      {location.state?.notice && (
        <p className="mt-4 text-sm text-green-800">{location.state.notice}</p>
      )}
      {serverError && (
        <p className="mt-4 text-sm text-red-700" role="alert">
          {serverError}
        </p>
      )}
      <form
        className="mt-6 grid gap-4"
        onSubmit={handleSubmit(submit)}
        noValidate
      >
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          {...register('email')}
          error={errors.email?.message}
        />
        <TextField
          label="Password"
          type="password"
          autoComplete="current-password"
          {...register('password')}
          error={errors.password?.message}
        />
        <Button className="w-full" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Signing in…' : 'Sign in'}
        </Button>
      </form>
      <p className="mt-5 text-sm text-muted">
        New player?{' '}
        <Link className="font-semibold text-ink underline" to="/register">
          Create an account
        </Link>
      </p>
      <p className="mt-3 text-sm text-muted">
        Browse without signing in:{' '}
        <Link className="underline" to="/">
          Home
        </Link>
        ,{' '}
        <Link className="underline" to="/tournaments">
          tournaments
        </Link>
        ,{' '}
        <Link className="underline" to="/venues">
          venues
        </Link>
        .
      </p>
    </AuthSplitLayout>
  );
}
