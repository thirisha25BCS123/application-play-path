import { ALL_DOMAINS, DOMAIN_META, formatAgeLabel } from '../data/ageBands';
import { SEED_ACTIVITIES } from '../data/seedActivities';
import { SEED_MILESTONES } from '../data/seedMilestones';
import {
  ActivityRecord,
  ChildProfile,
  DevelopmentDomain,
  DomainProgress,
  LearningActivity,
  Milestone,
  MilestoneRecord,
  ParentObservation,
} from '../types/models';
import { formatMilestoneTimestamp, getMilestoneStatus } from './milestoneService';
import { DateFilterPreset } from './timelineService';

export interface ReportFilters {
  dateFilter: DateFilterPreset;
  domain: DevelopmentDomain | 'all';
}

export interface ReportMilestoneEntry {
  milestone: Milestone;
  record: MilestoneRecord;
}

export interface ReportActivityEntry {
  activity: LearningActivity;
  record: ActivityRecord;
}

export interface ChildReportData {
  completedMilestones: ReportMilestoneEntry[];
  emergingMilestones: ReportMilestoneEntry[];
  observations: ParentObservation[];
  activityHistory: ReportActivityEntry[];
}

const DATE_WINDOW_DAYS: Record<Exclude<DateFilterPreset, 'all'>, number> = {
  '7d': 7,
  '30d': 30,
  '90d': 90,
};

function isWithinDateFilter(
  timestamp: string | undefined,
  dateFilter: DateFilterPreset
): boolean {
  if (dateFilter === 'all') return true;
  if (!timestamp) return false;
  const ts = new Date(timestamp).getTime();
  if (Number.isNaN(ts)) return false;
  const cutoff = Date.now() - DATE_WINDOW_DAYS[dateFilter] * 24 * 60 * 60 * 1000;
  return ts >= cutoff;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function computeDomainProgress(
  childId: string | null,
  records: Record<string, MilestoneRecord>
): DomainProgress[] {
  return ALL_DOMAINS.map((domain) => {
    const items = SEED_MILESTONES.filter((m) => m.domain === domain);
    let achieved = 0;
    let emerging = 0;
    let notYet = 0;

    for (const item of items) {
      const status = getMilestoneStatus(records, childId, item.id);
      if (status === 'achieved') achieved += 1;
      else if (status === 'emerging') emerging += 1;
      else notYet += 1;
    }

    const total = items.length;
    const completionPercent =
      total === 0 ? 0 : Math.round(((achieved + emerging * 0.5) / total) * 100);

    return { domain, total, achieved, emerging, notYet, completionPercent };
  });
}

export function computeOverallProgress(
  childId: string | null,
  records: Record<string, MilestoneRecord>
): {
  achieved: number;
  emerging: number;
  notYet: number;
  total: number;
  percent: number;
} {
  const breakdown = computeDomainProgress(childId, records);
  const total = breakdown.reduce((sum, d) => sum + d.total, 0);
  const achieved = breakdown.reduce((sum, d) => sum + d.achieved, 0);
  const emerging = breakdown.reduce((sum, d) => sum + d.emerging, 0);
  const notYet = breakdown.reduce((sum, d) => sum + d.notYet, 0);
  const percent =
    total === 0 ? 0 : Math.round(((achieved + emerging * 0.5) / total) * 100);
  return { achieved, emerging, notYet, total, percent };
}

export function computeActivityAnalytics(
  childId: string | null,
  activityRecords: Record<string, ActivityRecord>
): { triedCount: number; favoriteCount: number; totalMinutes: number } {
  if (!childId) return { triedCount: 0, favoriteCount: 0, totalMinutes: 0 };
  let triedCount = 0;
  let favoriteCount = 0;
  let totalMinutes = 0;

  for (const rec of Object.values(activityRecords)) {
    if (rec.childId !== childId) continue;
    if (rec.isFavorite) favoriteCount += 1;
    if (rec.isTried) {
      triedCount += 1;
      const act = SEED_ACTIVITIES.find((a) => a.id === rec.activityId);
      totalMinutes += act?.durationMinutes ?? 0;
    }
  }

  return { triedCount, favoriteCount, totalMinutes };
}

export function getGuidanceItems(
  childId: string | null,
  records: Record<string, MilestoneRecord>
): Milestone[] {
  if (!childId) return [];
  return SEED_MILESTONES.filter((m) => {
    if (!m.isRedFlagItem) return false;
    return getMilestoneStatus(records, childId, m.id) === 'not_yet';
  });
}

export function buildChildReportData(options: {
  childId: string | null;
  milestoneRecords: Record<string, MilestoneRecord>;
  activityRecords: Record<string, ActivityRecord>;
  observations: ParentObservation[];
  filters: ReportFilters;
}): ChildReportData {
  const { childId, milestoneRecords, activityRecords, observations, filters } =
    options;

  if (!childId) {
    return {
      completedMilestones: [],
      emergingMilestones: [],
      observations: [],
      activityHistory: [],
    };
  }

  const completedMilestones: ReportMilestoneEntry[] = [];
  const emergingMilestones: ReportMilestoneEntry[] = [];

  for (const rec of Object.values(milestoneRecords)) {
    if (rec.childId !== childId) continue;
    const milestone = SEED_MILESTONES.find((m) => m.id === rec.milestoneId);
    if (!milestone) continue;
    if (filters.domain !== 'all' && milestone.domain !== filters.domain) {
      continue;
    }
    if (!isWithinDateFilter(rec.updatedAt, filters.dateFilter)) {
      continue;
    }

    if (rec.status === 'achieved') {
      completedMilestones.push({ milestone, record: rec });
    } else if (rec.status === 'emerging') {
      emergingMilestones.push({ milestone, record: rec });
    }
  }

  const filteredObservations = observations
    .filter((obs) => {
      if (obs.childId !== childId) return false;
      if (filters.domain !== 'all' && obs.domain !== filters.domain) {
        return false;
      }
      const ts = obs.observedDate
        ? `${obs.observedDate}T12:00:00.000Z`
        : obs.createdAt;
      return isWithinDateFilter(ts, filters.dateFilter);
    })
    .sort((a, b) => {
      const dA = a.observedDate || a.createdAt;
      const dB = b.observedDate || b.createdAt;
      return dB.localeCompare(dA);
    });

  const activityHistory: ReportActivityEntry[] = [];
  for (const rec of Object.values(activityRecords)) {
    if (rec.childId !== childId || !rec.isTried) continue;
    const activity = SEED_ACTIVITIES.find((a) => a.id === rec.activityId);
    if (!activity) continue;
    if (filters.domain !== 'all' && activity.domain !== filters.domain) {
      continue;
    }
    if (!isWithinDateFilter(rec.lastTriedAt, filters.dateFilter)) {
      continue;
    }
    activityHistory.push({ activity, record: rec });
  }
  activityHistory.sort((a, b) =>
    (b.record.lastTriedAt ?? '').localeCompare(a.record.lastTriedAt ?? '')
  );

  return {
    completedMilestones,
    emergingMilestones,
    observations: filteredObservations,
    activityHistory,
  };
}

export function buildTextReport(
  child: ChildProfile | null,
  records: Record<string, MilestoneRecord>,
  reportData?: ChildReportData
): string {
  const header = child
    ? `PlayPath Progress Report for ${child.name} (DOB: ${child.dateOfBirth}, Age: ${formatAgeLabel(child.dateOfBirth)})`
    : 'PlayPath Progress Report';
  const overall = computeOverallProgress(child?.id ?? null, records);
  const domains = computeDomainProgress(child?.id ?? null, records);

  const lines = [
    header,
    `Overall Progress: ${overall.percent}% (${overall.achieved}/${overall.total} achieved, ${overall.emerging} emerging)`,
    '',
    'Domain Breakdown:',
    ...domains.map(
      (d) =>
        `- ${d.domain.toUpperCase()}: ${d.completionPercent}% (${d.achieved} achieved, ${d.emerging} emerging, ${d.notYet} not yet observed)`
    ),
  ];

  if (reportData) {
    lines.push(
      '',
      `Completed Milestones (${reportData.completedMilestones.length}):`,
      ...reportData.completedMilestones.map(
        (m) =>
          `• ${m.milestone.title} (${DOMAIN_META[m.milestone.domain].shortLabel})`
      ),
      '',
      `Emerging Milestones (${reportData.emergingMilestones.length}):`,
      ...reportData.emergingMilestones.map(
        (m) =>
          `• ${m.milestone.title} (${DOMAIN_META[m.milestone.domain].shortLabel})`
      ),
      '',
      `Observations (${reportData.observations.length}):`,
      ...reportData.observations.map(
        (o) => `• [${o.observedDate}] ${o.title}${o.note ? `: ${o.note}` : ''}`
      ),
      '',
      `Activity History (${reportData.activityHistory.length}):`,
      ...reportData.activityHistory.map(
        (a) =>
          `• ${a.activity.title} (${a.activity.durationMinutes} min)`
      )
    );
  }

  lines.push(
    '',
    'Note: PlayPath is an educational tracking tool and not a medical diagnosis.'
  );
  return lines.join('\n');
}

export function buildReportHtml(options: {
  child: ChildProfile;
  overall: ReturnType<typeof computeOverallProgress>;
  domains: DomainProgress[];
  reportData: ChildReportData;
  filters: ReportFilters;
}): string {
  const { child, overall, domains, reportData, filters } = options;

  const domainRows = domains
    .map(
      (d) => `
      <tr>
        <td>${escapeHtml(DOMAIN_META[d.domain].label)}</td>
        <td><strong>${d.completionPercent}%</strong></td>
        <td>${d.achieved} achieved / ${d.emerging} emerging / ${d.notYet} not yet</td>
      </tr>`
    )
    .join('');

  const completedList =
    reportData.completedMilestones.length > 0
      ? reportData.completedMilestones
          .map(
            (e) =>
              `<li><strong>${escapeHtml(e.milestone.title)}</strong> (${escapeHtml(
                DOMAIN_META[e.milestone.domain].shortLabel
              )}${e.record.achievedDate ? ` • ${escapeHtml(e.record.achievedDate)}` : ''})</li>`
          )
          .join('')
      : '<li>No completed milestones in this filter.</li>';

  const emergingList =
    reportData.emergingMilestones.length > 0
      ? reportData.emergingMilestones
          .map(
            (e) =>
              `<li><strong>${escapeHtml(e.milestone.title)}</strong> (${escapeHtml(
                DOMAIN_META[e.milestone.domain].shortLabel
              )} • ${escapeHtml(formatMilestoneTimestamp(e.record.updatedAt))})</li>`
          )
          .join('')
      : '<li>No emerging milestones in this filter.</li>';

  const observationList =
    reportData.observations.length > 0
      ? reportData.observations
          .map(
            (o) =>
              `<li><strong>[${escapeHtml(o.observedDate)}] ${escapeHtml(
                o.title
              )}</strong>${o.note ? ` — ${escapeHtml(o.note)}` : ''}</li>`
          )
          .join('')
      : '<li>No observations recorded in this filter.</li>';

  const activityList =
    reportData.activityHistory.length > 0
      ? reportData.activityHistory
          .map(
            (a) =>
              `<li><strong>${escapeHtml(a.activity.title)}</strong> (${a.activity.durationMinutes} min${
                a.record.lastTriedAt
                  ? ` • ${escapeHtml(formatMilestoneTimestamp(a.record.lastTriedAt))}`
                  : ''
              })</li>`
          )
          .join('')
      : '<li>No completed activities in this filter.</li>';

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <style>
    body { font-family: Arial, sans-serif; color: #262235; padding: 28px; line-height: 1.45; }
    .header { background: #F1EEFC; padding: 18px; border-radius: 12px; margin-bottom: 18px; }
    h1 { margin: 0 0 6px 0; color: #6B57B8; font-size: 22px; }
    h2 { color: #2C8A6E; font-size: 16px; border-bottom: 1px solid #E5DFD5; padding-bottom: 4px; margin-top: 20px; }
    table { width: 100%; border-collapse: collapse; margin-top: 8px; }
    th, td { text-align: left; padding: 8px; border-bottom: 1px solid #ECE7DF; font-size: 13px; }
    ul { padding-left: 18px; font-size: 13px; }
    li { margin-bottom: 5px; }
    .footer { margin-top: 24px; font-size: 11px; color: #665F7A; background: #FFF9F0; padding: 10px; border-radius: 8px; }
  </style>
</head>
<body>
  <div class="header">
    <h1>PlayPath Developmental Report — ${escapeHtml(child.name)}</h1>
    <div>Age: ${escapeHtml(formatAgeLabel(child.dateOfBirth))} • DOB: ${escapeHtml(
      child.dateOfBirth
    )} • Overall Completion: <strong>${overall.percent}%</strong></div>
    <div style="font-size: 12px; color: #665F7A; margin-top: 4px;">
      Filters: Date = ${escapeHtml(filters.dateFilter.toUpperCase())} • Category = ${escapeHtml(
        filters.domain.toUpperCase()
      )}
    </div>
  </div>

  <h2>Five-Domain Summary</h2>
  <table>
    <thead>
      <tr><th>Domain</th><th>Progress</th><th>Counts</th></tr>
    </thead>
    <tbody>${domainRows}</tbody>
  </table>

  <h2>Completed Milestones (${reportData.completedMilestones.length})</h2>
  <ul>${completedList}</ul>

  <h2>Emerging Milestones (${reportData.emergingMilestones.length})</h2>
  <ul>${emergingList}</ul>

  <h2>Parent Observations (${reportData.observations.length})</h2>
  <ul>${observationList}</ul>

  <h2>Completed Activity History (${reportData.activityHistory.length})</h2>
  <ul>${activityList}</ul>

  <div class="footer">
    PlayPath is an educational early-childhood milestone tracker and is not a medical diagnosis. Please consult a pediatrician for clinical guidance.
  </div>
</body>
</html>`;
}
