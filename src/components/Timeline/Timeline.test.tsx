import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Timeline } from './Timeline';

describe('Timeline', () => {
  it('is an ordered list of nodes whose markers are read as words, connectors inside their node', () => {
    render(
      <Timeline label="Follow-ups">
        <Timeline.Node marker="filled" time="9:00">
          First
        </Timeline.Node>
        <Timeline.Node marker="error" markerLabel="missing time" connector={<span>Wait 1 day</span>}>
          Second
        </Timeline.Node>
        <Timeline.Node marker="end" />
      </Timeline>,
    );
    const list = screen.getByRole('list', { name: 'Follow-ups' });
    expect(list.tagName).toBe('OL');
    const nodes = within(list).getAllByRole('listitem');
    expect(nodes).toHaveLength(3);
    expect(nodes.map((node) => node.getAttribute('data-marker'))).toEqual(['filled', 'error', 'end']);
    expect(nodes[0]).toHaveTextContent('9:00doneFirst');
    expect(nodes[1]).toHaveTextContent('Wait 1 daymissing timeSecond');
    expect(nodes[2]).toHaveTextContent('end');
    expect(nodes[0]!.querySelector('.kit-timeline__marker')!.closest('[aria-hidden="true"]')).not.toBeNull();
  });

  it('takes translated marker words', () => {
    render(
      <Timeline label="Suivi" markerLabels={{ filled: 'fait', ring: 'à venir', error: 'à corriger', end: 'fin' }}>
        <Timeline.Node>Un</Timeline.Node>
      </Timeline>,
    );
    expect(screen.getByRole('listitem')).toHaveTextContent('à venirUn');
  });
});
