import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '../../../components/ui/Button.jsx';
import { TextField } from '../../../components/ui/TextField.jsx';
import { getRuleDefaults } from '../api.js';
import { tournamentSchema } from '../schema.js';
import { RulesEditor } from './RulesEditor.jsx';

function ruleErrors(value, path = 'rules') {
  if (!value) return [];
  if (value.message) return [`${path}: ${value.message}`];
  return Object.entries(value).flatMap(([key, child]) =>
    ruleErrors(child, `${path}.${key}`),
  );
}

export function TournamentForm({
  tournament,
  sports,
  onSubmit,
  onCancel,
  error,
}) {
  const [rules, setRules] = useState(tournament?.rules ?? null);
  const [defaultsState, setDefaultsState] = useState('idle');
  const [defaultsError, setDefaultsError] = useState('');
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(tournamentSchema),
    defaultValues: {
      name: '',
      sport_id: '',
      format: 'knockout',
      start_date: '',
      end_date: '',
      rules: tournament?.rules,
    },
  });
  const sportId = watch('sport_id');
  const selectedSport = sports.find(
    (sport) => String(sport.id) === String(sportId),
  );

  useEffect(() => {
    if (!tournament) return;
    setRules(tournament.rules);
    reset({ ...tournament, sport_id: String(tournament.sport_id) });
  }, [tournament, reset]);

  async function loadDefaults(value) {
    setRules(null);
    setDefaultsError('');
    if (!value) return;
    setDefaultsState('loading');
    try {
      const result = await getRuleDefaults(value);
      setRules(result.rules);
      setValue('rules', result.rules, { shouldValidate: true });
      setDefaultsState('ready');
    } catch (reason) {
      setDefaultsError(
        reason.response?.data?.error?.message ??
          'Could not load rule defaults. Retry by choosing the sport again.',
      );
      setDefaultsState('error');
    }
  }

  function selectSport(event) {
    const value = event.target.value;
    setValue('sport_id', value, { shouldValidate: true });
    loadDefaults(value);
  }

  function changeRules(value) {
    setRules(value);
    setValue('rules', value, { shouldValidate: true });
  }

  return (
    <form className="grid gap-5" onSubmit={handleSubmit(onSubmit)}>
      <TextField
        label="Tournament name"
        {...register('name')}
        error={errors.name?.message}
      />
      <div className="grid gap-1.5">
        <label
          htmlFor="tournament-sport"
          className="text-sm font-medium text-slate-700"
        >
          Sport
        </label>
        <select
          id="tournament-sport"
          className="rounded-lg border border-slate-300 px-3 py-2"
          value={sportId}
          onChange={selectSport}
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
      <div className="grid gap-4 sm:grid-cols-3">
        <label className="grid gap-1.5 text-sm font-medium text-slate-700">
          Format
          <select
            className="rounded-lg border border-slate-300 px-3 py-2"
            {...register('format')}
          >
            <option value="knockout">Knockout</option>
            <option value="round_robin">Round robin</option>
            <option value="groups_knockout">Groups plus knockout</option>
          </select>
        </label>
        <TextField
          label="Start date"
          type="date"
          {...register('start_date')}
          error={errors.start_date?.message}
        />
        <TextField
          label="End date"
          type="date"
          {...register('end_date')}
          error={errors.end_date?.message}
        />
      </div>
      {defaultsState === 'loading' && (
        <p role="status">Loading sport rule defaults…</p>
      )}
      {defaultsState === 'error' && (
        <div>
          <p role="alert" className="text-red-700">
            {defaultsError}
          </p>
          <Button
            type="button"
            variant="secondary"
            className="mt-2"
            onClick={() => loadDefaults(sportId)}
          >
            Retry rule defaults
          </Button>
        </div>
      )}
      <RulesEditor
        rules={rules}
        sportType={selectedSport?.scoring_type}
        format={watch('format')}
        onChange={changeRules}
      />
      {errors.rules && (
        <ul className="text-sm text-red-700" role="alert">
          {ruleErrors(errors.rules).map((message) => (
            <li key={message}>{message}</li>
          ))}
        </ul>
      )}
      {error && (
        <p role="alert" className="text-red-700">
          {error}
        </p>
      )}
      <div className="flex gap-3">
        <Button
          type="submit"
          disabled={isSubmitting || defaultsState === 'loading' || !rules}
        >
          {tournament ? 'Save changes' : 'Create draft'}
        </Button>
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
