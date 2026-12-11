import clsx from 'clsx';
import type {RefObject} from 'react';

import type {Entry, EntryStatus} from './EntryForm';
import type {Priority} from './EntryForm';
import styles from './styles.module.css';

export type StatusFilter = 'All' | EntryStatus;
export type EntrySortKey = 'createdAt' | 'title' | 'assignee' | 'priority' | 'status' | 'dueDate';

const FILTERS: readonly StatusFilter[] = ['All', 'Open', 'In progress', 'Done'];
const STATUS_CYCLE: Record<EntryStatus, EntryStatus> = {
  Open: 'In progress',
  'In progress': 'Done',
  Done: 'Open',
};

const SORTABLE_COLUMNS: {label: string; key: EntrySortKey}[] = [
  {label: 'Title', key: 'title'},
  {label: 'Assignee', key: 'assignee'},
  {label: 'Priority', key: 'priority'},
  {label: 'Status', key: 'status'},
  {label: 'Due date', key: 'dueDate'},
];

function isOverdue(date: string) {
  if (!date) return false;
  const today = new Date();
  const todayKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  return date < todayKey;
}

function formatDueDate(date: string) {
  if (!date) return '—';
  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(`${date}T00:00:00`));
}

function priorityClass(priority: Priority) {
  return {
    Low: styles.priorityLow,
    Medium: styles.priorityMedium,
    High: styles.priorityHigh,
  }[priority];
}

export default function EntryTable({
  entries,
  totalEntries,
  counts,
  search,
  onSearch,
  searchRef,
  statusFilter,
  onStatusFilter,
  sortKey,
  sortDirection,
  onSort,
  onDelete,
  onStatusChange,
  onExport,
}: {
  entries: Entry[];
  totalEntries: number;
  counts: Record<EntryStatus, number>;
  search: string;
  onSearch: (value: string) => void;
  searchRef: RefObject<HTMLInputElement | null>;
  statusFilter: StatusFilter;
  onStatusFilter: (filter: StatusFilter) => void;
  sortKey: EntrySortKey;
  sortDirection: 'asc' | 'desc';
  onSort: (key: EntrySortKey) => void;
  onDelete: (entry: Entry) => void;
  onStatusChange: (id: string, status: EntryStatus) => void;
  onExport: () => void;
}) {
  const filterCount = (filter: StatusFilter) =>
    filter === 'All' ? totalEntries : counts[filter];

  return (
    <section className={styles.tableCard} aria-labelledby="task-list-heading">
      <div className={styles.tableHeading}>
        <div>
          <h2 id="task-list-heading">Your tasks</h2>
          <p>{totalEntries} {totalEntries === 1 ? 'task' : 'tasks'} in this workspace</p>
        </div>
        <button className={styles.secondaryButton} type="button" onClick={onExport} disabled={entries.length === 0}>
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 3v12m-5-5 5 5 5-5M5 17v4h14v-4" />
          </svg>
          Export CSV
        </button>
      </div>
      <div className={styles.tableToolbar}>
        <label className={styles.searchBox}>
          <span className={styles.srOnly}>Search tasks</span>
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
            <circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" />
          </svg>
          <input
            ref={searchRef}
            type="search"
            value={search}
            onChange={(event) => onSearch(event.target.value)}
            placeholder="Search tasks…"
          />
          <kbd aria-hidden="true">/</kbd>
        </label>
        <div className={styles.filterChips} role="group" aria-label="Filter tasks by status">
          {FILTERS.map((filter) => (
            <button
              className={clsx(styles.filterChip, statusFilter === filter && styles.filterChipActive)}
              type="button"
              key={filter}
              aria-pressed={statusFilter === filter}
              onClick={() => onStatusFilter(filter)}>
              {filter}<span>{filterCount(filter)}</span>
            </button>
          ))}
        </div>
      </div>
      <div className={styles.tableScroll} role="region" aria-label="Task table, scroll horizontally to view all columns" tabIndex={0}>
        <table className={styles.entryTable}>
          <thead>
            <tr>
              {SORTABLE_COLUMNS.map((column) => (
                <th
                  key={column.key}
                  scope="col"
                  aria-sort={sortKey === column.key ? (sortDirection === 'asc' ? 'ascending' : 'descending') : 'none'}>
                  <button type="button" onClick={() => onSort(column.key)}>
                    {column.label}
                    <span className={styles.sortIcon} aria-hidden="true">{sortKey === column.key ? (sortDirection === 'asc' ? '↑' : '↓') : '↕'}</span>
                  </button>
                </th>
              ))}
              <th scope="col" className={styles.actionsColumn}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {entries.map((entry) => (
              <tr className={styles.entryRow} key={entry.id}>
                <td className={styles.titleCell}>{entry.title}</td>
                <td><span className={styles.assigneeCell}><span className={styles.tableAvatar}>{entry.assignee.split(' ').map((part) => part[0]).slice(0, 2).join('')}</span>{entry.assignee}</span></td>
                <td><span className={clsx(styles.priorityPill, priorityClass(entry.priority))}>{entry.priority}</span></td>
                <td>
                  <button
                    type="button"
                    className={clsx(styles.statusPill, entry.status === 'Done' && styles.statusDone, entry.status === 'In progress' && styles.statusProgress)}
                    aria-label={`Change ${entry.title} status from ${entry.status} to ${STATUS_CYCLE[entry.status]}`}
                    onClick={() => onStatusChange(entry.id, STATUS_CYCLE[entry.status])}>
                    <span aria-hidden="true" />{entry.status}
                  </button>
                </td>
                <td className={isOverdue(entry.dueDate) ? styles.overdue : undefined}>{formatDueDate(entry.dueDate)}</td>
                <td>
                  <button className={styles.deleteButton} type="button" aria-label={`Delete ${entry.title}`} onClick={() => onDelete(entry)}>
                    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M4 7h16m-10 4v6m4-6v6M5 7l1 14h12l1-14M9 7V4h6v3" />
                    </svg>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {entries.length === 0 && (
        <div className={styles.emptyState}>
          <span className={styles.emptyIcon} aria-hidden="true">{totalEntries === 0 ? '✦' : '⌕'}</span>
          <h3>{totalEntries === 0 ? 'A fresh start' : 'No tasks found'}</h3>
          <p>{totalEntries === 0 ? 'Add your first task above and keep the momentum going.' : 'Try another search or clear the status filter.'}</p>
        </div>
      )}
      {entries.length > 0 && (
        <div className={styles.tableFooter}>Showing {entries.length} of {totalEntries} {totalEntries === 1 ? 'task' : 'tasks'}</div>
      )}
    </section>
  );
}
