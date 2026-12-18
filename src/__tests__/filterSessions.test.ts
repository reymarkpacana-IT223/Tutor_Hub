import { filterSessions } from '@/utils/filterSessions';
import { sampleSessions } from './fixtures/sessions';

describe('filterSessions', () => {
  it('returns every session for an empty query and All', () => {
    expect(filterSessions(sampleSessions, '', 'All')).toHaveLength(4);
  });

  it('matches the subject without regard to letter case', () => {
    const result = filterSessions(sampleSessions, 'cALCulus', 'All');
    expect(result.map((s) => s.id)).toEqual([2]);
  });

  it('matches the tutor name', () => {
    expect(filterSessions(sampleSessions, 'lea', 'All').map((s) => s.id)).toEqual([3]);
  });

  it('combines the search text with the category chip', () => {
    expect(filterSessions(sampleSessions, '', 'Programming').map((s) => s.id)).toEqual([1, 3]);
    expect(filterSessions(sampleSessions, 'web', 'Math')).toEqual([]);
  });
});
