import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '../../../components/ui/Button.jsx';
import { TextField } from '../../../components/ui/TextField.jsx';
import { venueSchema } from '../schema.js';

export function VenueForm({ venue, onSubmit, onCancel, error }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(venueSchema),
    defaultValues: {
      name: '',
      type: 'ground',
      location: '',
      notes: '',
      active: true,
    },
  });

  useEffect(() => {
    reset({
      name: venue?.name ?? '',
      type: venue?.type ?? 'ground',
      location: venue?.location ?? '',
      notes: venue?.notes ?? '',
      active: venue?.active ?? true,
    });
  }, [venue, reset]);

  return (
    <form className="grid gap-4" onSubmit={handleSubmit(onSubmit)}>
      <TextField
        label="Venue name"
        {...register('name')}
        error={errors.name?.message}
      />
      <div className="grid gap-1.5">
        <label className="text-sm font-medium text-muted" htmlFor="venue-type">
          Type
        </label>
        <select
          id="venue-type"
          className="rounded-lg border border-input px-3 py-2"
          {...register('type')}
        >
          <option value="ground">Ground</option>
          <option value="court">Court</option>
        </select>
        {errors.type && (
          <p role="alert" className="text-sm text-red-700">
            {errors.type.message}
          </p>
        )}
      </div>
      <TextField
        label="Location (optional)"
        {...register('location')}
        error={errors.location?.message}
      />
      <TextField
        label="Notes (optional)"
        {...register('notes')}
        error={errors.notes?.message}
      />
      <label className="flex items-center gap-2 text-sm font-medium">
        <input type="checkbox" {...register('active')} />
        Active for match scheduling
      </label>
      {error && (
        <p role="alert" className="text-red-700">
          {error}
        </p>
      )}
      <div className="flex gap-3">
        <Button type="submit" disabled={isSubmitting}>
          {venue ? 'Save changes' : 'Add venue'}
        </Button>
        {venue && (
          <Button type="button" variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}
