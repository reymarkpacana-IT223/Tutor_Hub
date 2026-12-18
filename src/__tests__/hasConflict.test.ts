import { hasConflict } from '@/utils/hasConflict';
import { sampleSessions } from './fixtures/sessions';

const [dataStructures, calculus, webDev, techWriting] = sampleSessions;

describe('hasConflict', () => {
  it('finds an overlap on the same day', () => {
    expect(hasConflict(calculus, [dataStructures])).toBe(dataStructures);
  });

  it('does not flag sessions that only touch (14:30 end, 14:30 start)', () => {
    expect(hasConflict(techWriting, [webDev])).toBeNull();
  });

  it('does not flag sessions on different days', () => {
    expect(hasConflict(webDev, [dataStructures, calculus])).toBeNull();
  });

  it('returns null for an empty list', () => {
    expect(hasConflict(calculus, [])).toBeNull();
  });

  it('ignores the candidate itself', () => {
    expect(hasConflict(calculus, [calculus])).toBeNull();
  });
});
