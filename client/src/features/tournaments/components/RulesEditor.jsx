import { TextField } from '../../../components/ui/TextField.jsx';
import { RuleNumberField } from './RuleNumberField.jsx';

export function RulesEditor({ rules, sportType, format, onChange }) {
  if (!rules)
    return <p role="status">Choose a sport to load its rule defaults.</p>;
  const setRule = (key, value) => onChange({ ...rules, [key]: value });
  const setPoint = (key, value) =>
    onChange({ ...rules, points: { ...rules.points, [key]: value } });
  const setDecider = (key, value) =>
    onChange({
      ...rules,
      knockout_tie_decider: { ...rules.knockout_tie_decider, [key]: value },
    });
  const groupRequired = format === 'groups_knockout';
  return (
    <fieldset className="grid gap-5 rounded-xl border border-line p-4">
      <legend className="px-2 font-semibold">Editable tournament rules</legend>
      <div className="grid gap-4 sm:grid-cols-3">
        {['win', 'draw', 'loss'].map((key) => (
          <RuleNumberField
            key={key}
            label={`Points: ${key}`}
            value={rules.points[key]}
            min={0}
            onChange={(value) => setPoint(key, value ?? 0)}
          />
        ))}
        {sportType === 'volleyball' && (
          <>
            <RuleNumberField
              label="Points for a 3–2 win"
              value={rules.points.win_3_2}
              min={0}
              onChange={(value) => setPoint('win_3_2', value ?? 0)}
            />
            <RuleNumberField
              label="Points for a 2–3 loss"
              value={rules.points.loss_2_3}
              min={0}
              onChange={(value) => setPoint('loss_2_3', value ?? 0)}
            />
          </>
        )}
        <RuleNumberField
          label="Walkover grace (minutes)"
          value={rules.walkover_grace_minutes}
          min={0}
          onChange={(value) => setRule('walkover_grace_minutes', value ?? 0)}
        />
        <RuleNumberField
          label="Group size (3–5)"
          value={rules.group_size}
          required={groupRequired}
          min={3}
          onChange={(value) => setRule('group_size', value)}
        />
        <RuleNumberField
          label="Teams advancing per group"
          value={rules.teams_advancing_per_group}
          required={groupRequired}
          onChange={(value) => setRule('teams_advancing_per_group', value)}
        />
        <RuleNumberField
          label="Match duration (minutes)"
          value={rules.match_duration_minutes}
          required
          max={1440}
          onChange={(value) => setRule('match_duration_minutes', value)}
        />
        <RuleNumberField
          label="Break between matches (minutes)"
          value={rules.break_minutes_between_matches ?? 15}
          min={1}
          max={1440}
          onChange={(value) =>
            setRule('break_minutes_between_matches', value ?? 15)
          }
        />
        <RuleNumberField
          label="Team rest (minutes)"
          value={rules.team_rest_minutes ?? 60}
          min={1}
          max={10080}
          onChange={(value) => setRule('team_rest_minutes', value ?? 60)}
        />
        {sportType === 'cricket' && (
          <RuleNumberField
            label="Cricket overs per innings"
            value={rules.cricket_overs_per_innings}
            required
            onChange={(value) => setRule('cricket_overs_per_innings', value)}
          />
        )}
        {sportType === 'volleyball' && (
          <>
            <RuleNumberField
              label="Sets to win (best of 5 default)"
              value={rules.volleyball_sets_to_win}
              onChange={(value) => setRule('volleyball_sets_to_win', value)}
            />
            <RuleNumberField
              label="Points per set"
              value={rules.volleyball_points_per_set}
              onChange={(value) => setRule('volleyball_points_per_set', value)}
            />
            <RuleNumberField
              label="Points in deciding set"
              value={rules.volleyball_deciding_set_points}
              onChange={(value) =>
                setRule('volleyball_deciding_set_points', value)
              }
            />
          </>
        )}
        {sportType === 'kabaddi' && (
          <RuleNumberField
            label="Kabaddi match length (minutes)"
            value={rules.kabaddi_match_length_minutes}
            required
            onChange={(value) => setRule('kabaddi_match_length_minutes', value)}
          />
        )}
      </div>
      <TextField
        label="Tie-break order (comma separated)"
        value={rules.tie_break_order.join(', ')}
        onChange={(event) =>
          setRule(
            'tie_break_order',
            event.target.value
              .split(',')
              .map((part) => part.trim())
              .filter(Boolean),
          )
        }
      />
      <p className="text-xs text-muted">
        Available order values are prefilled from the sport proposal; edit or
        reorder them as needed.
      </p>
      {sportType === 'football' && (
        <div className="grid gap-3 sm:grid-cols-3">
          <RuleNumberField
            label="Penalty kicks per team"
            value={rules.knockout_tie_decider.kicks_each}
            onChange={(value) => setDecider('kicks_each', value ?? 1)}
          />
          <label>
            <input
              type="checkbox"
              checked={rules.knockout_tie_decider.sudden_death}
              onChange={(event) =>
                setDecider('sudden_death', event.target.checked)
              }
            />{' '}
            Sudden death
          </label>
          <label>
            <input
              type="checkbox"
              checked={rules.knockout_tie_decider.extra_time_optional}
              onChange={(event) =>
                setDecider('extra_time_optional', event.target.checked)
              }
            />{' '}
            Extra time optional
          </label>
        </div>
      )}
      {sportType === 'cricket' && (
        <div className="grid gap-3 sm:grid-cols-2">
          <RuleNumberField
            label="Super over balls per team"
            value={rules.knockout_tie_decider.balls_each}
            onChange={(value) => setDecider('balls_each', value ?? 1)}
          />
          <label>
            <input
              type="checkbox"
              checked={rules.knockout_tie_decider.repeat_until_lead}
              onChange={(event) =>
                setDecider('repeat_until_lead', event.target.checked)
              }
            />{' '}
            Repeat until one team leads
          </label>
        </div>
      )}
      {sportType === 'kabaddi' && (
        <div className="grid gap-3 sm:grid-cols-2">
          <RuleNumberField
            label="Tie raids per team"
            value={rules.knockout_tie_decider.raids_each}
            onChange={(value) => setDecider('raids_each', value ?? 1)}
          />
          <label>
            <input
              type="checkbox"
              checked={rules.knockout_tie_decider.golden_raid}
              onChange={(event) =>
                setDecider('golden_raid', event.target.checked)
              }
            />{' '}
            Golden raid if still tied
          </label>
        </div>
      )}
      {sportType === 'volleyball' && (
        <p>Knockout tie decider: not required for volleyball.</p>
      )}
    </fieldset>
  );
}
