import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { Button } from './Button.jsx';
import { DataTable } from './DataTable.jsx';
import { StatusPill } from './StatusPill.jsx';

afterEach(() => cleanup());

describe('shared UI accessibility', () => {
  it('renders a primary button with a real button role and touch height', () => {
    render(<Button>Save</Button>);
    const button = screen.getByRole('button', { name: 'Save' });
    expect(button.classList.contains('bg-lime')).toBe(true);
    expect(button.classList.contains('text-navy')).toBe(true);
    expect(button.classList.contains('min-h-11')).toBe(true);
  });

  it('renders status text in a pill', () => {
    render(<StatusPill status="in_progress" />);
    const pill = screen.getByText('in progress');
    expect(pill.classList.contains('rounded-full')).toBe(true);
  });

  it('uses scoped table headers and row headers', () => {
    render(
      <DataTable
        columns={[
          { key: 'name', label: 'Name' },
          { key: 'sport', label: 'Sport' },
        ]}
        rows={[{ id: 2, name: 'Falcons', sport: 'Football' }]}
        getRowKey={(row) => row.id}
      />,
    );
    const table = screen.getByRole('table');
    expect(table.querySelector('thead th')?.getAttribute('scope')).toBe('col');
    expect(table.querySelector('tbody th')?.getAttribute('scope')).toBe('row');
    expect(table.querySelector('tbody th')?.textContent).toBe('Falcons');
  });
});
