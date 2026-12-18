import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react-native';
import type { ComponentProps } from 'react';
import SessionsScreen from '@/screens/SessionsScreen';
import { fetchSessions } from '@/services/sessionsApi';
import { sampleSessions } from './fixtures/sessions';

jest.mock('@/services/sessionsApi', () => ({ fetchSessions: jest.fn() }));
jest.mock('@/services/bookingsApi', () => ({ fetchBookings: jest.fn().mockResolvedValue([]) }));
jest.mock('@/context/AuthContext', () => ({
  useAuth: () => ({ session: { user: { id: 'user-1' } }, loading: false }),
}));

const mockFetchSessions = jest.mocked(fetchSessions);
type Props = ComponentProps<typeof SessionsScreen>;
const props = { navigation: { navigate: jest.fn() }, route: { key: 'Sessions', name: 'Sessions' } } as unknown as Props;

function renderScreen() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity } } });
  return render(
    <QueryClientProvider client={client}>
      <SessionsScreen {...props} />
    </QueryClientProvider>,
  );
}

describe('SessionsScreen', () => {
  it('shows the sessions from the service', async () => {
    mockFetchSessions.mockResolvedValue(sampleSessions);
    await renderScreen();
    expect(await screen.findByText('Data Structures')).toBeTruthy();
    expect(screen.getByText('4 sessions this week')).toBeTruthy();
  });

  it('shows the error view with Retry when the service fails', async () => {
    mockFetchSessions.mockRejectedValue(new Error('Network request failed'));
    await renderScreen();
    expect(await screen.findByText("Couldn't load the sessions. Check your connection.")).toBeTruthy();
    expect(screen.getByText('Retry')).toBeTruthy();
  });
});
