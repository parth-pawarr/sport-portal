import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '../../../components/ui/Button.jsx';
import { TextField } from '../../../components/ui/TextField.jsx';
import { teamSchema } from '../schema.js';

export function TeamForm({ team, sports, onSubmit, onCancel, error }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(teamSchema),
    defaultValues: { name: '', sport_id: '' },
  });

  useEffect(() => {
    reset({
      name: team?.name ?? '',
      sport_id: team?.sport_id ?? sports[0]?.id ?? '',
    });
  }, [team, sports, reset]);

  return (
    <form className="grid gap-4" onSubmit={handleSubmit(onSubmit)}>
      <TextField
        label="Team name"
        {...register('name')}
        error={errors.name?.message}
      />
      <div className="grid gap-1.5">
        <label
          htmlFor="team-sport"
          className="text-sm font-medium text-slate-700"
        >
          Sport
        </label>
        <select
          id="team-sport"
          className="rounded-lg border border-slate-300 px-3 py-2"
          {...register('sport_id')}
        >
          <option value="">Choose a sport</option>
          {sports.map((sport) => (
            <option key={sport.id} value={sport.id}>
              {sport.name}
            </option>
          ))}
        </select>
        {errors.sport_id && (
          <p role="alert" className="text-sm text-red-700">
            {errors.sport_id.message}
          </p>
        )}
      </div>
      {error && (
        <p role="alert" className="text-red-700">
          {error}
        </p>
      )}
      <div className="flex gap-3">
        <Button type="submit" disabled={isSubmitting}>
          {team ? 'Save changes' : 'Create team'}
        </Button>
        {team && (
          <Button type="button" variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}
