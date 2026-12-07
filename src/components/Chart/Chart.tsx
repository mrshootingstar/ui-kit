import { useEffect, useId, useState, type CSSProperties, type Ref } from 'react';
import { browserShare } from '../../adapters';
import type { Share } from '../../ports';
import { CaptionWithAside, cx, type HeadingLevel, LoadingStatus, Placeholder } from '../../internal';
import { type ChartKind, type ChartPoint, type ChartSeries, layoutChartFor, type Slot, tickRoom } from './layout';

export type { ChartPoint, ChartSeries };
export type { HeadingLevel };

export type ChartProps = {
  /** The chart's visible caption and accessible name, such as "Followers". */
  label: string;
  /** A line under the caption, such as "Last 30 days"; it describes the chart. */
  subtitle?: string;
  /** Renders the caption as a heading of this level, so the chart joins the page outline. */
  headingLevel?: HeadingLevel;
  /**
   * 1 to 3 series. Each after the first adds a dash or pattern and a marker shape to its colour. Give a range's x
   * values with `y: null` where a reading is missing, so the axis spans the whole range.
   */
  series: readonly ChartSeries[];
  /** Words for an x value: an axis tick, a table row, the readout and the callout, such as "12 Dec". */
  formatX: (x: Date | number) => string;
  /** Words for a value: an axis tick, a table cell, the readout and the callout, such as "1,204". */
  formatY: (y: number) => string;
  /** Words for a missing reading in the table and the readout, such as "No data". Default: an empty cell. */
  missingLabel?: string;
  /** The header of the table's x column, such as "Day". */
  xLabel: string;
  /** What the values count, shown above the plot, such as "Followers, count". */
  yLabel?: string;
  /** Shown in place of the plot when no series has a reading. */
  emptyLabel: string;
  /** The toggle's words while the chart shows, such as "Show as table". */
  tableLabel: string;
  /** The toggle's words while the table shows, such as "Show as chart". */
  chartLabel: string;
  /**
   * For a phone's first screen: the toggle sits at the end of the caption row rather than on its own row, and the
   * readout takes one line where the chart is wide enough, and all its lines in a narrow chart; no words are cut.
   */
  compact?: boolean;
  /**
   * While the data loads: words such as "Loading followers", announced as a status. The chart keeps its caption and
   * holds the plot's place with a placeholder of the same size, marked busy, so nothing shifts when the data arrives.
   */
  loading?: string;
  className?: string;
  ref?: Ref<HTMLElement>;
};

const at = (value: number) => `${value}%`;


type Words = Pick<ChartProps, 'formatX' | 'formatY' | 'missingLabel'>;

function Readout({ slot, series, formatX, formatY, missingLabel }: Words & { slot: Slot; series: readonly ChartSeries[] }) {
  return (
    <span className="kit-chart__readout">
      <span className="kit-chart__readout-x">{formatX(slot.x)}</span>
      {slot.ys.map((y, index) => {
        const value = y === null ? missingLabel : formatY(y);
        if (!value) return null;
        return (
          <span key={index} className="kit-chart__readout-value">
            {series.length > 1 && <span className="kit-chart__key" data-series={index + 1} />}
            {series.length > 1 ? `${series[index]!.label} ${value}` : value}
          </span>
        );
      })}
    </span>
  );
}

function XYChart({ kind, compact, loading, label, subtitle, headingLevel, series, formatX, formatY, missingLabel = '', xLabel, yLabel, emptyLabel, tableLabel, chartLabel, className, ref }: ChartProps & { kind: ChartKind }) {
  const labelId = useId();
  const subtitleId = useId();
  const [plot, setPlot] = useState<HTMLDivElement | null>(null);
  const [endWords, setEndWords] = useState<HTMLSpanElement | null>(null);
  const [labelShare, setLabelShare] = useState<Share>();
  useEffect(() => (plot && endWords ? browserShare.watchShare(endWords, plot, (share) => setLabelShare((was) => (was && Math.abs(was.width - share.width) < 0.5 && Math.abs(was.height - share.height) < 0.5 ? was : share))) : undefined), [plot, endWords]);
  const { slots, xTicks, yTicks, paths, zero, callout, endLabel } = layoutChartFor(kind, series, labelShare);
  const ends = series.map((_, index) => slots.findLastIndex((slot) => slot.ys[index] !== null));
  const multiple = series.length > 1;
  const called = callout ? slots[callout.slot]! : null;

  return (
    <figure ref={ref} className={cx('kit-chart', className)} data-kind={kind} data-compact={compact || undefined} data-loading={loading !== undefined || undefined} aria-busy={loading !== undefined || undefined} aria-labelledby={labelId} aria-describedby={subtitle ? subtitleId : undefined}>
      <CaptionWithAside id={labelId} label={label} subtitle={subtitle} subtitleId={subtitleId} headingLevel={headingLevel}
        block="kit-chart"
        aside={
          compact && (slots.length > 0 || loading !== undefined) ? (
            <span className="kit-chart__toggle-room" aria-hidden="true">
              <span>{tableLabel}</span>
              <span>{chartLabel}</span>
            </span>
          ) : undefined
        }
      />
      {loading !== undefined ? (
        <div className="kit-chart__loading" style={{ '--_kit-chart-readout-full': Math.max(series.length, 1) + 1 } as CSSProperties}>
          <LoadingStatus words={loading} />
          <Placeholder className="kit-chart__placeholder" />
        </div>
      ) : slots.length === 0 ? (
        <p className="kit-chart__empty">{emptyLabel}</p>
      ) : (
        <>
          <details className="kit-chart__data">
            <summary className="kit-chart__toggle">
              <span className="kit-chart__toggle-table">{tableLabel}</span>
              <span className="kit-chart__toggle-chart">{chartLabel}</span>
            </summary>
            <div className="kit-chart__table-scroll" role="region" aria-label={label} tabIndex={0}>
              <table className="kit-chart__table">
                <caption className="kit-chart__table-caption">{label}</caption>
                <thead>
                  <tr>
                    <th scope="col">{xLabel}</th>
                    {series.map((one, index) => (
                      <th key={index} scope="col">
                        {one.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {slots.map((slot, slotIndex) => (
                    <tr key={slotIndex}>
                      <th scope="row">{formatX(slot.x)}</th>
                      {slot.ys.map((y, index) => (
                        <td key={index}>{y === null ? missingLabel : formatY(y)}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
          {multiple && (
            <ul className="kit-chart__legend">
              {series.map((one, index) => (
                <li key={index} className="kit-chart__legend-item">
                  <span className="kit-chart__key" data-series={index + 1} aria-hidden="true" />
                  {one.label}
                </li>
              ))}
            </ul>
          )}
          {yLabel && <p className="kit-chart__y-label">{yLabel}</p>}
          <div className="kit-chart__frame" aria-hidden="true" data-callout={(called && kind === 'bar') || undefined} style={{ '--_kit-chart-readout-full': series.length + 1 } as CSSProperties}>
            {called && kind === 'bar' && (
              <div className="kit-chart__callout-row">
                <span
                  className="kit-chart__callout"
                  data-align={called.at < 50 ? 'start' : 'end'}
                  style={{ insetInlineStart: at(called.at), maxInlineSize: at(called.at < 50 ? 100 - called.at : called.at) }}
                >
                  {`${formatY(called.ys[0]!)} · ${formatX(called.x)}`}
                </span>
              </div>
            )}
            <div className="kit-chart__y-axis">
              {yTicks.map((tick) => (
                <span key={tick.value} className="kit-chart__tick" style={{ insetBlockEnd: at(tick.at) }}>
                  {formatY(tick.value)}
                </span>
              ))}
            </div>
            <div ref={setPlot} className="kit-chart__plot">
              {yTicks.map((tick) => (
                <span key={tick.value} className="kit-chart__grid" data-baseline={tick.value === 0 || undefined} style={{ insetBlockEnd: at(tick.at) }} />
              ))}
              {kind === 'line' && (
                <svg className="kit-chart__lines" viewBox="0 0 100 100" preserveAspectRatio="none">
                  {paths.map((path, index) => (
                    <path key={index} className="kit-chart__line" data-series={index + 1} d={path} vectorEffect="non-scaling-stroke" />
                  ))}
                </svg>
              )}
              {slots.map((slot, slotIndex) => (
                <span key={slotIndex} className="kit-chart__slot" data-last={slotIndex === slots.length - 1 || undefined} style={{ inlineSize: at(slot.to - slot.from) }}>
                  <span
                    className="kit-chart__crosshair"
                    style={kind === 'line' ? { insetInlineStart: at(slot.at) } : { insetInlineStart: at(slot.from), inlineSize: at(slot.to - slot.from) }}
                  />
                  {slot.heights.map((height, index) => {
                    if (height === null) return null;
                    if (kind === 'line') {
                      return (
                        <span
                          key={index}
                          className="kit-chart__marker"
                          data-series={index + 1}
                          data-alone={slot.alone[index] || undefined}
                          data-end={ends[index] === slotIndex || undefined}
                          style={{ insetInlineStart: at(slot.at), insetBlockEnd: at(height) }}
                        />
                      );
                    }
                    const style = {
                      '--_kit-chart-from': slot.from,
                      '--_kit-chart-to': slot.to,
                      '--_kit-chart-index': index,
                      '--_kit-chart-count': slot.heights.length,
                      insetBlockEnd: at(Math.min(height, zero)),
                      blockSize: at(Math.abs(height - zero)),
                    } as CSSProperties;
                    return (
                      <span
                        key={index}
                        className="kit-chart__bar"
                        data-series={index + 1}
                        data-negative={height < zero || undefined}
                        data-zero={slot.ys[index] === 0 || undefined}
                        style={style}
                      />
                    );
                  })}
                  <Readout slot={slot} series={series} formatX={formatX} formatY={formatY} missingLabel={missingLabel} />
                </span>
              ))}
              {called && kind === 'line' && (
                <span
                  ref={setEndWords}
                  className="kit-chart__callout"
                  data-align={called.at < 50 ? 'start' : 'end'}
                  data-side={endLabel!.side}
                  style={{ insetInlineStart: at(called.at), insetBlockEnd: at(called.heights[0]! + (endLabel!.side ? -endLabel!.shift : endLabel!.shift)), maxInlineSize: at(called.at < 50 ? 100 - called.at : called.at) }}
                >
                  {formatY(called.ys[0]!)}
                </span>
              )}
            </div>
            <div className="kit-chart__x-axis" style={{ '--_kit-chart-tick-room': tickRoom(xTicks), '--_kit-chart-tick-span': xTicks.length > 1 ? xTicks.at(-1)!.at - xTicks[0]!.at : 100 } as CSSProperties}>
              {xTicks.map((tick, index) => (
                <span
                  key={index}
                  className="kit-chart__tick"
                  data-edge={index === 0 ? 'start' : index === xTicks.length - 1 ? 'end' : undefined}
                  data-minor={(index % 2 === 1 && index !== xTicks.length - 1) || undefined}
                  data-before-end={(index > 0 && index === xTicks.length - 2) || undefined}
                  style={{ insetInlineStart: at(tick.at) }}
                >
                  {formatX(tick.value)}
                </span>
              ))}
            </div>
          </div>
        </>
      )}
    </figure>
  );
}

/**
 * Values over time or a numeric x as 1 to 3 lines. The markup is complete without script: axes, the readout and the
 * callout are HTML that grows with the text; the lines are a stretched SVG whose strokes keep their width and break
 * at missing readings; hovering a column shows its readout in a reserved row above the plot (the latest reading by
 * default); one series labels its last reading; and a native toggle swaps the plot for a table of the values.
 */
export function LineChart(props: ChartProps) {
  return <XYChart kind="line" {...props} />;
}

/**
 * One bar per x value from zero on a linear, uncapped axis, for 1 to 3 series side by side; a 0 is a baseline tick
 * and a missing reading draws nothing. One series labels its highest bar with its value and x. Otherwise as LineChart.
 */
export function BarChart(props: ChartProps) {
  return <XYChart kind="bar" {...props} />;
}
