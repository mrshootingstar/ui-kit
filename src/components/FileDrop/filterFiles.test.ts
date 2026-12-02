import { describe, expect, it } from 'vitest';
import { filterFiles } from './filterFiles';

const file = (name: string, type: string, size = 10) => new File(['x'.repeat(size)], name, { type });

const photo = file('photo.png', 'image/png');
const scan = file('scan.PDF', 'application/pdf');
const notes = file('notes.txt', 'text/plain');
const untyped = file('report.pdf', '');

describe('filterFiles', () => {
  it('accepts every file when there are no rules', () => {
    expect(filterFiles([photo, notes], {})).toEqual({ accepted: [photo, notes], rejected: [] });
    expect(filterFiles([photo, notes], { accept: [] }).accepted).toEqual([photo, notes]);
  });

  it('matches exact MIME types without regard to case', () => {
    expect(filterFiles([scan, notes], { accept: ['Application/PDF'] })).toEqual({ accepted: [scan], rejected: [{ file: notes, reason: 'type' }] });
  });

  it('matches wildcard MIME types by their top-level type only', () => {
    const imagery = file('image.bin', 'imagery/x');
    expect(filterFiles([photo, imagery, notes], { accept: ['image/*'] })).toEqual({
      accepted: [photo],
      rejected: [
        { file: imagery, reason: 'type' },
        { file: notes, reason: 'type' },
      ],
    });
    expect(filterFiles([photo, notes], { accept: ['*/*'] }).accepted).toEqual([photo, notes]);
  });

  it('matches extensions by the end of the name without regard to case, even when the browser gives no type', () => {
    expect(filterFiles([scan, untyped, notes], { accept: ['.pdf'] }).accepted).toEqual([scan, untyped]);
    expect(filterFiles([file('archive.tar.gz', '')], { accept: ['.gz'] }).accepted).toHaveLength(1);
    expect(filterFiles([file('pdf', '')], { accept: ['.pdf'] }).accepted).toEqual([]);
  });

  it('accepts a file that matches any of several rules', () => {
    expect(filterFiles([photo, scan, notes], { accept: ['image/*', 'application/pdf'] }).accepted).toEqual([photo, scan]);
  });

  it('rejects files larger than the limit and keeps one exactly at it', () => {
    const atLimit = file('a.png', 'image/png', 100);
    const over = file('b.png', 'image/png', 101);
    expect(filterFiles([atLimit, over], { maxSize: 100 })).toEqual({ accepted: [atLimit], rejected: [{ file: over, reason: 'size' }] });
  });

  it('reports the type before the size when both fail', () => {
    expect(filterFiles([file('big.txt', 'text/plain', 500)], { accept: ['image/*'], maxSize: 100 }).rejected[0]?.reason).toBe('type');
  });
});
