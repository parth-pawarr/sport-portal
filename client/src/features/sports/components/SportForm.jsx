import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '../../../components/ui/Button.jsx';
import { TextField } from '../../../components/ui/TextField.jsx';
import { scoringTypes, sportSchema } from '../schema.js';

export function SportForm({ sport, onSubmit, onCancel, error }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(sportSchema),
    defaultValues: { name: '', scoring_type: 'cricket', description: '' },
  });

  useEffect(() => {
    reset({
      name: sport?.name ?? '',
      scoring_type: sport?.scoring_type ?? 'cricket',
      description: sport?.description ?? '',
    });
  }, [sport, reset]);

  return (
    <form className="grid gap-4" onSubmit={handleSubmit(onSubmit)}>
      <TextField
        label="Sport name"
        {...register('name')}
        error={errors.name?.message}
      />
      <div className="grid gap-1.5">
        <label
          className="text-sm font-medium text-slate-700"
          htmlFor="scoring_type"
        >
          Scoring type
        </label>
        <select
          id="scoring_type"
          className="rounded-lg border border-slate-300 px-3 py-2"
          {...register('scoring_type')}
        >
          {scoringTypes.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
        {errors.scoring_type && (
          <p role="alert" className="text-sm text-red-700">
            {errors.scoring_type.message}
          </p>
        )}
      </div>
      <TextField
        label="Description"
        {...register('description')}
        error={errors.description?.message}
      />
      {error && (
        <p role="alert" className="text-red-700">
          {error}
        </p>
      )}
      <div className="flex gap-3">
        <Button type="submit" disabled={isSubmitting}>
          {sport ? 'Save changes' : 'Add sport'}
        </Button>
        {sport && (
          <Button type="button" variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}
