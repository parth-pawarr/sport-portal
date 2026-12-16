import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { describe, expect, it } from 'vitest';
import App from './App.jsx';

describe('application shell', () => {
  it('renders the portal foundation', async () => {
    const container = document.createElement('div');
    const root = createRoot(container);
    await act(async () => root.render(createElement(App)));
    expect(container.textContent).toContain('Sports Portal');
    expect(container.textContent).toContain('Tournaments');
    expect(container.textContent).toContain('Log in');
    expect(container.textContent).toContain('Register');
    await act(async () => root.unmount());
  });
});
