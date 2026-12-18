import { fireEvent, render, screen } from '@testing-library/react-native';
import SessionCard from '@/components/SessionCard';
import { sampleSessions } from './fixtures/sessions';

const session = sampleSessions[0];

describe('SessionCard', () => {
  it('shows the initial, subject, category and schedule', async () => {
    await render(<SessionCard session={session} booked={false} onPress={jest.fn()} />);
    expect(screen.getByText('D')).toBeTruthy();
    expect(screen.getByText('Data Structures')).toBeTruthy();
    expect(screen.getByText('Programming · Mon 3:00 PM')).toBeTruthy();
    expect(screen.queryByText('Booked')).toBeNull();
  });

  it('shows the Booked badge when booked', async () => {
    await render(<SessionCard session={session} booked onPress={jest.fn()} />);
    expect(screen.getByText('Booked')).toBeTruthy();
  });

  it('shows the Conflict label only when not booked', async () => {
    await render(<SessionCard session={session} booked={false} conflict onPress={jest.fn()} />);
    expect(screen.getByText('Conflict')).toBeTruthy();
  });

  it('calls onPress with the session id', async () => {
    const onPress = jest.fn();
    await render(<SessionCard session={session} booked={false} onPress={onPress} />);
    await fireEvent.press(screen.getByRole('button'));
    expect(onPress).toHaveBeenCalledWith(1);
  });
});
