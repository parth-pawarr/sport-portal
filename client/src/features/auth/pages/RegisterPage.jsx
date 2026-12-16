import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../../../components/ui/Button.jsx';
import { TextField } from '../../../components/ui/TextField.jsx';
import { AuthSplitLayout } from '../components/AuthSplitLayout.jsx';
import { getApiError } from '../../../lib/http.js';
import { useAuth } from '../AuthContext.jsx';
import { registerSchema } from '../schema.js';

export function RegisterPage() {
  const { register: createAccount } = useAuth();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState('');
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', email: '', password: '' },
  });

  async function submit(values) {
    setServerError('');
    try {
      await createAccount(values);
      navigate('/login', {
        replace: true,
        state: { notice: 'Account created. You can now sign in.' },
      });
    } catch (error) {
      setServerError(getApiError(error).message);
    }
  }

  return (
    <AuthSplitLayout
      headline="Your game starts here."
      description="Create your player account and get ready to represent your team."
    >
      <p className="text-sm font-semibold uppercase tracking-widest text-muted">
        K.K. Wagh Sports Portal
      </p>
      <h2 className="mt-2 text-4xl text-ink">Player registration</h2>
      <p className="mt-2 text-sm text-muted">
        Public registration creates a player account.
      </p>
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
          label="Full name"
          autoComplete="name"
          {...register('name')}
          error={errors.name?.message}
        />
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
          autoComplete="new-password"
          {...register('password')}
          error={errors.password?.message}
        />
        <Button className="w-full" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Creating account…' : 'Create player account'}
        </Button>
      </form>
      <p className="mt-5 text-sm text-muted">
        Already registered?{' '}
        <Link className="font-semibold text-ink underline" to="/login">
          Sign in
        </Link>
      </p>
    </AuthSplitLayout>
  );
}
