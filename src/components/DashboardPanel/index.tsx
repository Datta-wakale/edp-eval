import {useColorMode} from '@docusaurus/theme-common';
import Link from '@docusaurus/Link';
import clsx from 'clsx';
import {useEffect, useMemo, useRef, useState} from 'react';
import type {CSSProperties, ReactNode, RefObject} from 'react';

import EntryForm from './EntryForm';
import EntryTable from './EntryTable';
import type {Entry, EntryStatus, Priority, TeamMember} from './EntryForm';
import type {EntrySortKey, StatusFilter} from './EntryTable';
import styles from './styles.module.css';

export type {Entry} from './EntryForm';
export type DashboardPanelProps = {
  title?: string;
  initialEntries?: Entry[];
};

type ViewId = 'dashboard' | 'analytics' | 'team' | 'settings' | 'help';
type Settings = {compact: boolean};

const STORAGE_KEYS = {
  entries: 'edp-dashboard:entries',
  settings: 'edp-dashboard:settings',
} as const;

const TEAM: readonly TeamMember[] = [
  {name: 'Maya Chen', initials: 'MC', role: 'Product lead', color: 'violet'},
  {name: 'Oliver James', initials: 'OJ', role: 'Frontend engineer', color: 'blue'},
  {name: 'Sofia Patel', initials: 'SP', role: 'Designer', color: 'rose'},
  {name: 'Noah Williams', initials: 'NW', role: 'Backend engineer', color: 'green'},
];

const NAV_LINKS = [
  {label: 'Home', to: '/'},
  {label: 'Docs', to: '/docs/intro'},
  {label: 'GitHub', href: 'https://github.com/facebook/docusaurus'},
] as const;

const VIEW_ITEMS: {id: ViewId; label: string; icon: string}[] = [
  {id: 'dashboard', label: 'Dashboard', icon: 'grid'},
  {id: 'analytics', label: 'Analytics', icon: 'chart'},
  {id: 'team', label: 'Team', icon: 'users'},
  {id: 'settings', label: 'Settings', icon: 'settings'},
  {id: 'help', label: 'Help', icon: 'help'},
];

const FAQ_ITEMS = [
  {
    question: 'How do I add a task?',
    answer: 'Fill in a title and assignee in the form, choose any options you need, then select Add task.',
  },
  {
    question: 'Where is my task data stored?',
    answer: 'Tasks and display preferences are saved in this browser on this device.',
  },
  {
    question: 'Can I export my tasks?',
    answer: 'Use Export CSV above the table to download the rows currently shown.',
  },
] as const;

const SAMPLE_ENTRIES: Entry[] = [
  {
    id: 'sample-1',
    title: 'Review the onboarding flow',
    assignee: 'Maya Chen',
    priority: 'High',
    status: 'In progress',
    dueDate: '',
    createdAt: 4,
  },
  {
    id: 'sample-2',
    title: 'Update the component library',
    assignee: 'Oliver James',
    priority: 'Medium',
    status: 'Open',
    dueDate: '',
    createdAt: 3,
  },
  {
    id: 'sample-3',
    title: 'Prepare launch illustrations',
    assignee: 'Sofia Patel',
    priority: 'Low',
    status: 'Done',
    dueDate: '',
    createdAt: 2,
  },
  {
    id: 'sample-4',
    title: 'Document the API changes',
    assignee: 'Noah Williams',
    priority: 'Medium',
    status: 'Open',
    dueDate: '',
    createdAt: 1,
  },
];

function useLocalStorage<T>(
  key: string,
  initialValue: T,
): [T, (value: T | ((current: T) => T)) => void, boolean] {
  const [value, setValue] = useState(initialValue);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(key);
      if (saved !== null) {
        setValue(JSON.parse(saved) as T);
      }
    } catch (error) {
      console.error(`Unable to load ${key} from local storage.`, error);
    } finally {
      setHydrated(true);
    }
  }, [key]);

  useEffect(() => {
    if (!hydrated) {
      return;
    }
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error(`Unable to save ${key} to local storage.`, error);
    }
  }, [hydrated, key, value]);

  return [value, setValue, hydrated];
}

function Icon({name}: {name: string}) {
  const paths: Record<string, string> = {
    grid: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
    chart: 'M4 19V5m0 14h16M8 15l3-4 3 2 5-7',
    users: 'M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2m6-10a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm6-7a4 4 0 0 1 0 8m2 3a4 4 0 0 1 3 4v2',
    settings: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm0-5v2m0 14v2m9-9h-2M5 12H3m15.36-6.36-1.42 1.42M7.06 16.94l-1.42 1.42m12.72 0-1.42-1.42M7.06 7.06 5.64 5.64',
    help: 'M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3m.1 4h.01M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0z',
  };
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[name]} />
    </svg>
  );
}

function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      className={styles.toggle}
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}>
      <span className={styles.toggleThumb} />
    </button>
  );
}

function DashboardPanel({
  title = 'Hii, Datta',
  initialEntries = SAMPLE_ENTRIES,
}: DashboardPanelProps) {
  const colorMode = useColorMode();
  const [entries, setEntries, entriesHydrated] = useLocalStorage(
    STORAGE_KEYS.entries,
    initialEntries,
  );
  const [settings, setSettings] = useLocalStorage<Settings>(
    STORAGE_KEYS.settings,
    {compact: false},
  );
  const [activeView, setActiveView] = useState<ViewId>('dashboard');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');
  const [sortKey, setSortKey] = useState<EntrySortKey>('createdAt');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [toast, setToast] = useState<{message: string; undo?: boolean} | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const deleteTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const deletedEntry = useRef<Entry | null>(null);

  const counts = useMemo(() => {
    const result: Record<EntryStatus, number> = {
      Open: 0,
      'In progress': 0,
      Done: 0,
    };
    entries.forEach((entry) => {
      result[entry.status] += 1;
    });
    return result;
  }, [entries]);

  const visibleEntries = useMemo(() => {
    const query = search.trim().toLowerCase();
    const filtered = entries.filter((entry) => {
      const matchesStatus = statusFilter === 'All' || entry.status === statusFilter;
      const matchesSearch =
        query.length === 0 ||
        [entry.title, entry.assignee, entry.priority, entry.status]
          .some((value) => value.toLowerCase().includes(query));
      return matchesStatus && matchesSearch;
    });
    const priorityRank: Record<Priority, number> = {Low: 0, Medium: 1, High: 2};
    return [...filtered].sort((a, b) => {
      let comparison = 0;
      if (sortKey === 'createdAt') {
        comparison = a.createdAt - b.createdAt;
      } else if (sortKey === 'priority') {
        comparison = priorityRank[a.priority] - priorityRank[b.priority];
      } else {
        const left = a[sortKey] ?? '';
        const right = b[sortKey] ?? '';
        comparison = String(left).localeCompare(String(right));
      }
      return sortDirection === 'asc' ? comparison : -comparison;
    });
  }, [entries, search, sortDirection, sortKey, statusFilter]);

  const total = entries.length;
  const completion = total === 0 ? 0 : Math.round((counts.Done / total) * 100);

  function showToast(message: string, undo = false) {
    if (toastTimer.current) {
      clearTimeout(toastTimer.current);
    }
    setToast({message, undo});
    toastTimer.current = setTimeout(() => setToast(null), 5000);
  }

  useEffect(() => {
    const mediaQuery = window.matchMedia('(max-width: 996px)');
    const updateViewport = () => setIsMobile(mediaQuery.matches);
    updateViewport();
    mediaQuery.addEventListener('change', updateViewport);
    return () => mediaQuery.removeEventListener('change', updateViewport);
  }, []);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape' && drawerOpen) {
        setDrawerOpen(false);
        menuButtonRef.current?.focus();
      }
      const target = event.target;
      const isTyping =
        target instanceof HTMLElement &&
        (target.isContentEditable ||
          ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName));
      if (event.key === '/' && !isTyping && !event.metaKey && !event.ctrlKey && !event.altKey) {
        event.preventDefault();
        searchRef.current?.focus();
      }
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen]);

  useEffect(
    () => () => {
      if (toastTimer.current) {
        clearTimeout(toastTimer.current);
      }
      if (deleteTimer.current) {
        clearTimeout(deleteTimer.current);
      }
    },
    [],
  );

  function addEntry(values: Omit<Entry, 'id' | 'createdAt'>) {
    const entry: Entry = {
      ...values,
      id: crypto.randomUUID(),
      createdAt: Date.now(),
    };
    setEntries((current) => [entry, ...current]);
    showToast('Task added');
  }

  function deleteEntry(entry: Entry) {
    if (deleteTimer.current) {
      clearTimeout(deleteTimer.current);
    }
    deletedEntry.current = entry;
    setEntries((current) => current.filter((item) => item.id !== entry.id));
    showToast('Task deleted', true);
    deleteTimer.current = setTimeout(() => {
      deletedEntry.current = null;
      setToast(null);
    }, 5000);
  }

  function undoDelete() {
    const entry = deletedEntry.current;
    if (!entry) {
      return;
    }
    if (deleteTimer.current) {
      clearTimeout(deleteTimer.current);
    }
    deletedEntry.current = null;
    setEntries((current) => [entry, ...current]);
    setToast(null);
  }

  function exportCsv() {
    const columns = ['Title', 'Assignee', 'Priority', 'Status', 'Due'];
    const csvCell = (value: string) => {
      const safeValue = /^[=+\-@]/.test(value) ? `'${value}` : value;
      return `"${safeValue.replaceAll('"', '""')}"`;
    };
    const rows = [
      columns,
      ...visibleEntries.map((entry) => [
        entry.title,
        entry.assignee,
        entry.priority,
        entry.status,
        entry.dueDate,
      ]),
    ];
    const blob = new Blob([rows.map((row) => row.map(csvCell).join(',')).join('\r\n')], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'dashboard-tasks.csv';
    anchor.click();
    URL.revokeObjectURL(url);
  }

  function changeSort(nextKey: EntrySortKey) {
    if (sortKey === nextKey) {
      setSortDirection((current) => (current === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(nextKey);
      setSortDirection(nextKey === 'createdAt' ? 'desc' : 'asc');
    }
  }

  function setTheme() {
    colorMode.setColorMode(colorMode.colorMode === 'dark' ? 'light' : 'dark');
  }
 
  function handleViewChange(view: ViewId) {
    setActiveView(view);
    setDrawerOpen(false);
    if (isMobile) {
      menuButtonRef.current?.focus();
    }
  }

  function closeDrawer() {
    setDrawerOpen(false);
    menuButtonRef.current?.focus();
  }
 

  const assigneeCounts = useMemo(
    () =>
      TEAM.map((member) => ({
        ...member,
        openTasks: entries.filter(
          (entry) => entry.assignee === member.name && entry.status !== 'Done',
        ).length,
      })),
    [entries],
  );

  const rootClassName = clsx(
    styles.root,
    settings.compact && styles.compact,
  );
  const searchRefForTable: RefObject<HTMLInputElement | null> = searchRef;

  return (
    <div className={rootClassName}>
      <header className={styles.header}>
        <div className={styles.brandWrap}>
          <button
            ref={menuButtonRef}
            className={styles.menuButton}
            type="button"
            aria-label={drawerOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={drawerOpen}
            onClick={() => setDrawerOpen((open) => !open)}>
            <span />
            <span />
            <span />
          </button>
          <Link className={styles.brand} to="/">
            <span className={styles.brandMark} aria-hidden="true">N</span>
            <span>Northstar</span>
          </Link>
        </div>
        <nav className={styles.primaryNav} aria-label="Primary">
          {NAV_LINKS.map((item) =>
            'to' in item ? (
              <Link key={item.label} to={item.to}>{item.label}</Link>
            ) : (
              <a key={item.label} href={item.href} target="_blank" rel="noreferrer">
                {item.label}<span className={styles.srOnly}> (opens in a new tab)</span>
              </a>
            ),
          )}
        </nav>
        <div className={styles.headerActions}>
          <button
            type="button"
            className={styles.themeButton}
            onClick={setTheme}
            aria-label={`Switch to ${colorMode.colorMode === 'dark' ? 'light' : 'dark'} mode`}>
            <span aria-hidden="true">{colorMode.colorMode === 'dark' ? '☀' : '☾'}</span>
          </button>
          <span className={styles.headerAvatar} aria-label="Signed in as Alex Morgan">AM</span>
        </div>
      </header>

      {drawerOpen && isMobile && (
        <button
          type="button"
          className={styles.drawerOverlay}
          aria-label="Close navigation menu"
          onClick={closeDrawer}
        />
      )}

      <aside
        className={clsx(styles.sidebar, drawerOpen && styles.sidebarOpen)}
        aria-label="Dashboard sections"
        aria-hidden={isMobile && !drawerOpen}>
        <p className={styles.sidebarLabel}>Workspace</p>
        <nav aria-label="Dashboard">
          {VIEW_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={clsx(styles.navItem, activeView === item.id && styles.navItemActive)}
              aria-current={activeView === item.id ? 'page' : undefined}
              tabIndex={isMobile && !drawerOpen ? -1 : 0}
              onClick={() => handleViewChange(item.id)}>
              <Icon name={item.icon} />
              <span>{item.label}</span>
              {item.id === 'dashboard' && <span className={styles.navItemDot} aria-hidden="true" />}
            </button>
          ))}
        </nav>
        <div className={styles.sidebarBottom}>
          <div className={styles.workspaceCard}>
            <span className={styles.workspaceIcon} aria-hidden="true">✦</span>
            <div>
              <strong>Team workspace</strong>
              <span>Product &amp; design</span>
            </div>
          </div>
        </div>
      </aside>

      <main className={styles.main}>
        {activeView === 'dashboard' && (
          <DashboardView
            entries={entries}
            visibleEntries={visibleEntries}
            counts={counts}
            total={total}
            completion={completion}
            title={title}
            team={TEAM}
            search={search}
            onSearch={setSearch}
            searchRef={searchRefForTable}
            statusFilter={statusFilter}
            onStatusFilter={setStatusFilter}
            sortKey={sortKey}
            sortDirection={sortDirection}
            onSort={changeSort}
            onAdd={addEntry}
            onDelete={deleteEntry}
            onStatusChange={(id, status) =>
              setEntries((current) =>
                current.map((entry) => (entry.id === id ? {...entry, status} : entry)),
              )
            }
            onExport={exportCsv}
          />
        )}
        {activeView === 'analytics' && <AnalyticsView entries={entries} counts={counts} />}
        {activeView === 'team' && <TeamView members={assigneeCounts} />}
        {activeView === 'settings' && (
          <SettingsView
            darkMode={colorMode.colorMode === 'dark'}
            onThemeChange={setTheme}
            compact={settings.compact}
            onCompactChange={() => setSettings((current) => ({...current, compact: !current.compact}))}
            confirmClear={confirmClear}
            onConfirmClear={() => {
              setEntries([]);
              setConfirmClear(false);
              showToast('All tasks cleared');
            }}
            onStartClear={() => setConfirmClear(true)}
            onCancelClear={() => setConfirmClear(false)}
          />
        )}
        {activeView === 'help' && <HelpView />}
      </main>

      <footer className={styles.footer}>
        <div className={styles.footerLinks}>
          <Link to="/">Home</Link>
          <Link to="/docs/intro">Docs</Link>
          <a href="https://github.com/facebook/docusaurus" target="_blank" rel="noreferrer">GitHub</a>
        </div>
        <span className={styles.footerCredit}>Built with Docusaurus · © {new Date().getFullYear()}</span>
        <span className={styles.systemStatus}>
          <span className={styles.statusDot} aria-hidden="true" />
          All systems operational
        </span>
      </footer>

      <div className={styles.toastRegion} aria-live="polite" aria-atomic="true">
        {toast && (
          <div className={styles.toast}>
            <span>{toast.message}</span>
            {toast.undo && (
              <button type="button" onClick={undoDelete}>Undo</button>
            )}
          </div>
        )}
      </div>
      {!entriesHydrated && <span className={styles.srOnly} aria-live="polite">Loading saved tasks</span>}
    </div>
  );
}

function DashboardView({
  entries,
  visibleEntries,
  counts,
  total,
  completion,
  title,
  team,
  search,
  onSearch,
  searchRef,
  statusFilter,
  onStatusFilter,
  sortKey,
  sortDirection,
  onSort,
  onAdd,
  onDelete,
  onStatusChange,
  onExport,
}: {
  entries: Entry[];
  visibleEntries: Entry[];
  counts: Record<EntryStatus, number>;
  total: number;
  completion: number;
  title: string;
  team: readonly TeamMember[];
  search: string;
  onSearch: (value: string) => void;
  searchRef: RefObject<HTMLInputElement | null>;
  statusFilter: StatusFilter;
  onStatusFilter: (filter: StatusFilter) => void;
  sortKey: EntrySortKey;
  sortDirection: 'asc' | 'desc';
  onSort: (key: EntrySortKey) => void;
  onAdd: (entry: Omit<Entry, 'id' | 'createdAt'>) => void;
  onDelete: (entry: Entry) => void;
  onStatusChange: (id: string, status: EntryStatus) => void;
  onExport: () => void;
}) {
  const kpis = [
    {label: 'Total tasks', value: total, icon: '▦', tone: 'neutral'},
    {label: 'Open', value: counts.Open, icon: '○', tone: 'blue'},
    {label: 'In progress', value: counts['In progress'], icon: '◷', tone: 'amber'},
    {label: 'Done', value: counts.Done, icon: '✓', tone: 'green'},
  ] as const;
  const progressStyle = {'--progress': `${completion}%`} as CSSProperties;

  return (
    <>
      <div className={styles.pageHeading}>
        <div>
          <p className={styles.eyebrow}>Your workspace at a glance</p>
          <h1>{title} <span aria-hidden="true">✦</span></h1>
          <p>Here’s what’s happening with your team today.</p>
        </div>
        <span className={styles.dateBadge}>Today</span>
      </div>
      <section className={styles.kpiGrid} aria-label="Task overview">
        {kpis.map((kpi) => (
          <article className={styles.kpiCard} key={kpi.label}>
            <div className={styles.kpiTop}>
              <span>{kpi.label}</span>
              <span className={clsx(styles.kpiIcon, styles[`kpi${kpi.tone}`])} aria-hidden="true">{kpi.icon}</span>
            </div>
            <strong className={styles.kpiValue}>{kpi.value}</strong>
            {kpi.label === 'Total tasks' ? (
              <div className={styles.progressWrap}>
                <div className={styles.progressTrack} role="progressbar" aria-label="Tasks completed" aria-valuenow={completion} aria-valuemin={0} aria-valuemax={100}>
                  <span className={styles.progressFill} style={progressStyle} />
                </div>
                <span>{completion}% complete</span>
              </div>
            ) : <span className={styles.kpiHint}>{kpi.label === 'Done' ? 'Completed tasks' : 'Needs attention'}</span>}
          </article>
        ))}
      </section>
      <EntryForm team={team} onSubmit={onAdd} />
      <EntryTable
        entries={visibleEntries}
        totalEntries={entries.length}
        counts={counts}
        search={search}
        onSearch={onSearch}
        searchRef={searchRef}
        statusFilter={statusFilter}
        onStatusFilter={onStatusFilter}
        sortKey={sortKey}
        sortDirection={sortDirection}
        onSort={onSort}
        onDelete={onDelete}
        onStatusChange={onStatusChange}
        onExport={onExport}
      />
    </>
  );
}

function AnalyticsView({
  entries,
  counts,
}: {
  entries: Entry[];
  counts: Record<EntryStatus, number>;
}) {
  const priorities: Priority[] = ['High', 'Medium', 'Low'];
  const statusItems: {label: EntryStatus; value: number; color: string}[] = [
    {label: 'Open', value: counts.Open, color: 'blue'},
    {label: 'In progress', value: counts['In progress'], color: 'amber'},
    {label: 'Done', value: counts.Done, color: 'green'},
  ];
  const maxCount = Math.max(1, ...statusItems.map((item) => item.value), ...priorities.map((priority) => entries.filter((entry) => entry.priority === priority).length));
  const bars = [
    ...statusItems,
    ...priorities.map((priority) => ({
      label: priority,
      value: entries.filter((entry) => entry.priority === priority).length,
      color: priority.toLowerCase(),
    })),
  ];

  return (
    <ViewHeading eyebrow="Insights" title="Analytics" description="A clear picture of work across your team.">
      <section className={styles.chartGrid} aria-label="Task breakdown">
        {[
          {title: 'By status', items: bars.slice(0, 3)},
          {title: 'By priority', items: bars.slice(3)},
        ].map((group) => (
          <article className={styles.panelCard} key={group.title}>
            <h2>{group.title}</h2>
            {group.items.map((item) => (
              <div className={styles.barRow} key={item.label}>
                <div className={styles.barLabel}><span>{item.label}</span><strong>{item.value}</strong></div>
                <div className={styles.barTrack}>
                  <span className={clsx(styles.barFill, styles[`bar${item.color}`])} style={{'--bar-width': `${(item.value / maxCount) * 100}%`} as CSSProperties} />
                </div>
              </div>
            ))}
            <p className={styles.panelNote}>{entries.length} tasks in your workspace</p>
          </article>
        ))}
      </section>
    </ViewHeading>
  );
}

function TeamView({members}: {members: (TeamMember & {openTasks: number})[]}) {
  return (
    <ViewHeading eyebrow="People" title="Your team" description="Meet the people moving work forward.">
      <section className={styles.teamGrid} aria-label="Team members">
        {members.map((member) => (
          <article className={styles.teamCard} key={member.name}>
            <span className={clsx(styles.personAvatar, styles[`avatar${member.color}`])}>{member.initials}</span>
            <h2>{member.name}</h2>
            <p>{member.role}</p>
            <span className={styles.taskCount}>{member.openTasks} open {member.openTasks === 1 ? 'task' : 'tasks'}</span>
          </article>
        ))}
      </section>
    </ViewHeading>
  );
}

function SettingsView({
  darkMode,
  onThemeChange,
  compact,
  onCompactChange,
  confirmClear,
  onConfirmClear,
  onStartClear,
  onCancelClear,
}: {
  darkMode: boolean;
  onThemeChange: () => void;
  compact: boolean;
  onCompactChange: () => void;
  confirmClear: boolean;
  onConfirmClear: () => void;
  onStartClear: () => void;
  onCancelClear: () => void;
}) {
  return (
    <ViewHeading eyebrow="Preferences" title="Settings" description="Make this workspace feel like yours.">
      <section className={styles.settingsCard} aria-label="Dashboard settings">
        <div className={styles.settingRow}>
          <div><h2>Dark appearance</h2><p>Use the site’s dark colour theme.</p></div>
          <Toggle checked={darkMode} onChange={onThemeChange} label="Dark appearance" />
        </div>
        <div className={styles.settingRow}>
          <div><h2>Compact density</h2><p>Reduce spacing across dashboard cards and rows.</p></div>
          <Toggle checked={compact} onChange={onCompactChange} label="Compact density" />
        </div>
        <div className={clsx(styles.settingRow, styles.dangerSetting)}>
          <div><h2>Clear all data</h2><p>Remove every task saved in this browser.</p></div>
          {!confirmClear ? (
            <button className={styles.dangerButton} type="button" onClick={onStartClear}>Clear data</button>
          ) : (
            <div className={styles.confirmActions}>
              <span>Are you sure?</span>
              <button className={styles.dangerButton} type="button" onClick={onConfirmClear}>Yes, clear</button>
              <button className={styles.secondaryButton} type="button" onClick={onCancelClear}>Cancel</button>
            </div>
          )}
        </div>
      </section>
    </ViewHeading>
  );
}

function HelpView() {
  return (
    <ViewHeading eyebrow="Support" title="How can we help?" description="Quick answers to help you get more from your workspace.">
      <section className={styles.helpCard} aria-label="Frequently asked questions">
        {FAQ_ITEMS.map((item) => (
          <details className={styles.faqItem} key={item.question}>
            <summary>{item.question}</summary>
            <p>{item.answer}</p>
          </details>
        ))}
        <Link className={styles.primaryButton} to="/docs/intro">Read the docs</Link>
      </section>
    </ViewHeading>
  );
}

function ViewHeading({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <>
      <div className={styles.pageHeading}>
        <div><p className={styles.eyebrow}>{eyebrow}</p><h1>{title}</h1><p>{description}</p></div>
      </div>
      {children}
    </>
  );
}

export default DashboardPanel;
