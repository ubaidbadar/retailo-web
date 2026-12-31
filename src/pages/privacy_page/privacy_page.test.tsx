// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { expect, it } from 'vitest';
import PUBLISHER from '../../constants/publisher';
import PrivacyPage from '.';

it('shows the policy and a working email address', () => {
  render(<MemoryRouter><PrivacyPage /></MemoryRouter>);
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Privacy policy');
  expect(PUBLISHER.email).toMatch(/^\S+@\S+\.\S+$/);
  expect(screen.getByRole('link', { name: PUBLISHER.email }).getAttribute('href')).toBe(`mailto:${PUBLISHER.email}`);
});
