import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '../../../components/ui/Button.jsx';
import { TextField } from '../../../components/ui/TextField.jsx';
import { playerProfileSchema } from '../schema.js';

const emptyValues = { enrollment_no: '', department: '', year: '', phone: '' };

export function PlayerForm({
  initialValues,
  onSubmit,
  submitLabel = 'Save profile',
}) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(playerProfileSchema),
    defaultValues: initialValues ?? emptyValues,
  });
  const fields = [
    ['enrollment_no', 'Enrollment number', 'text'],
    ['department', 'Department', 'text'],
    ['year', 'Year (1 to 6)', 'number'],
    ['phone', 'Phone (10 to 15 digits)', 'tel'],
  ];

  return (
    <form
      className="grid gap-4 sm:grid-cols-2"
      onSubmit={handleSubmit(onSubmit)}
    >
      {fields.map(([name, label, type]) => (
        <TextField
          key={name}
          label={label}
          type={type}
          {...register(name)}
          error={errors[name]?.message}
          min={type === 'number' ? 1 : undefined}
          max={type === 'number' ? 6 : undefined}
        />
      ))}
      <Button className="sm:col-span-2" type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Saving…' : submitLabel}
      </Button>
    </form>
  );
}
