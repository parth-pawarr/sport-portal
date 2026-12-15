import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Button } from '../../../components/ui/Button.jsx';
import { Card } from '../../../components/ui/Card.jsx';
import { TextField } from '../../../components/ui/TextField.jsx';
import { getApiError } from '../../../lib/http.js';
import { useAuth } from '../AuthContext.jsx';
import { loginSchema } from '../schema.js';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [serverError, setServerError] = useState('');
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  async function submit(values) {
    setServerError('');
    try {
      await login(values);
      navigate(location.state?.from?.pathname ?? '/dashboard', { replace: true });
    } catch (error) {
      setServerError(getApiError(error).message);
    }
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-lg items-center px-5 py-10">
      <Card className="w-full">
        <p className="text-sm font-semibold uppercase tracking-widest text-brand-700">K.K. Wagh Sports Portal</p>
        <h1 className="mt-2 text-3xl font-bold text-ink">Sign in</h1>
        {location.state?.notice && <p className="mt-4 text-sm text-green-800">{location.state.notice}</p>}
        {serverError && <p className="mt-4 text-sm text-red-700" role="alert">{serverError}</p>}
        <form className="mt-6 grid gap-4" onSubmit={handleSubmit(submit)} noValidate>
          <TextField label="Email" type="email" autoComplete="email" {...register('email')} error={errors.email?.message} />
          <TextField label="Password" type="password" autoComplete="current-password" {...register('password')} error={errors.password?.message} />
          <Button className="w-full" type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Signing in…' : 'Sign in'}
          </Button>
        </form>
        <p className="mt-5 text-sm text-slate-600">
          New player? <Link className="font-medium text-brand-700 underline" to="/register">Create an account</Link>
        </p>
        <p className="mt-3 text-sm text-slate-600">Browse without signing in: <Link className="text-brand-700 underline" to="/">Home</Link>, <Link className="text-brand-700 underline" to="/tournaments">tournaments</Link>, <Link className="text-brand-700 underline" to="/venues">venues</Link>.</p>
      </Card>
    </main>
  );
}
