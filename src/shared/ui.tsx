import React from 'react';
import { AlertCircle, CheckCircle2, ChevronLeft, ChevronRight, ImageOff, Inbox, Loader2, LucideIcon, Search, X } from 'lucide-react';
import { useMediaQuery } from './hooks';

export type Tone = 'brand' | 'good' | 'bad' | 'warn' | 'plain';
const cx = (...names: (string | false | null | undefined)[]) => names.filter(Boolean).join(' ');
const TONES: Record<Tone, string> = {
  brand: 'bg-brand-soft text-brand-ink', good: 'bg-good-soft text-good', bad: 'bg-bad-soft text-bad',
  warn: 'bg-warn-soft text-warn', plain: 'bg-tint text-muted'
};

export const statusTone = (status?: string | null): Tone =>
  status === 'Present' || status === 'Approved' || status === 'Active' || status === 'Uploaded' ? 'good'
    : status === 'Absent' || status === 'Rejected' || status === 'Unavailable' || status === 'Deactivated' ? 'bad'
      : status === 'Half Day' || status === 'Pending' || status === 'On Leave' ? 'warn' : 'plain';

export const initials = (name = '') =>
  name.replace(/^(Mr|Mrs|Ms|Dr|Prof)\.?\s+/i, '').split(/\s+/).filter(Boolean).slice(0, 2).map((word) => word[0]).join('').toUpperCase() || '?';

// ---- Buttons and small pieces ----
type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & { kind?: 'primary' | 'outline' | 'danger' | 'ghost'; icon?: LucideIcon; busy?: boolean; small?: boolean };
const KINDS = {
  primary: 'bg-brand text-white hover:bg-brand-bright', outline: 'border border-line bg-white text-ink hover:bg-tint',
  danger: 'border border-bad/30 bg-white text-bad hover:bg-bad-soft', ghost: 'text-brand hover:bg-tint'
};
export function Button({ kind = 'primary', icon: Icon, busy, small, className, children, disabled, type = 'button', ...rest }: ButtonProps) {
  return (
    <button type={type} disabled={disabled || busy} className={cx('inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors disabled:opacity-55', small ? 'min-h-9 px-3 text-sm' : 'min-h-11 px-4', KINDS[kind], className)} {...rest}>
      {busy ? <Loader2 className="size-4 animate-spin" aria-hidden /> : Icon && <Icon className="size-4 shrink-0" aria-hidden />}
      {children}
    </button>
  );
}

export function IconButton({ icon: Icon, label, className, ...rest }: React.ButtonHTMLAttributes<HTMLButtonElement> & { icon: LucideIcon; label: string }) {
  return (
    <button type="button" aria-label={label} title={label} className={cx('grid size-11 shrink-0 place-items-center rounded-lg text-muted hover:bg-tint hover:text-ink disabled:opacity-50', className)} {...rest}>
      <Icon className="size-5" aria-hidden />
    </button>
  );
}

export const Badge = ({ tone, children }: { tone?: Tone; children: React.ReactNode }) => (
  <span className={cx('inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap', TONES[tone ?? 'plain'])}>{children}</span>
);
export const StatusBadge = ({ status }: { status?: string | null }) => <Badge tone={statusTone(status)}>{status || 'Not marked'}</Badge>;

export const Avatar = ({ name }: { name?: string }) => (
  <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-full bg-brand-soft text-sm font-semibold text-brand-ink">{initials(name)}</span>
);

export function Card({ title, action, children, className, flush }: { title?: React.ReactNode; action?: React.ReactNode; children: React.ReactNode; className?: string; flush?: boolean }) {
  return (
    <section className={cx('min-w-0 rounded-xl border border-line bg-white', className)}>
      {(title || action) && <header className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3 sm:px-5">
        <h2 className="font-semibold">{title}</h2>{action}
      </header>}
      <div className={flush ? undefined : 'p-4 sm:p-5'}>{children}</div>
    </section>
  );
}

export function PageHeader({ title, detail, children }: { title: string; detail?: React.ReactNode; children?: React.ReactNode }) {
  React.useEffect(() => { document.title = `${title} | School of Scholars, Katol`; }, [title]);
  return (
    <div className="no-print mb-5 flex flex-wrap items-end justify-between gap-3">
      <div className="min-w-0"><h1 className="text-2xl font-semibold tracking-tight">{title}</h1>{detail && <p className="mt-0.5 text-muted">{detail}</p>}</div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}

export function Stats({ items }: { items: { label: string; value: React.ReactNode; note?: React.ReactNode; tone?: Tone }[] }) {
  return (
    <dl className={cx('grid grid-cols-1 gap-3 min-[360px]:grid-cols-2', items.length === 6 ? 'md:grid-cols-3' : 'lg:grid-cols-4')}>
      {items.map(({ label, value, note, tone }) => (
        <div key={label} className="min-w-0 rounded-xl border border-line bg-white p-3.5 sm:p-4">
          <dt className="truncate text-sm text-muted">{label}</dt>
          <dd className={cx('mt-1 truncate text-xl font-semibold tabular-nums sm:text-2xl', tone === 'good' && 'text-good', tone === 'bad' && 'text-bad', tone === 'warn' && 'text-warn', tone === 'brand' && 'text-brand')}>{value ?? '—'}</dd>
          {note && <dd className="mt-0.5 truncate text-xs text-muted sm:text-sm">{note}</dd>}
        </div>
      ))}
    </dl>
  );
}

// ---- Messages and states ----
export function Banner({ tone = 'bad', children, onRetry }: { tone?: 'bad' | 'good' | 'warn'; children?: React.ReactNode; onRetry?: () => void }) {
  if (!children) return null;
  const Icon = tone === 'good' ? CheckCircle2 : AlertCircle;
  return (
    <div role={tone === 'bad' ? 'alert' : 'status'} className={cx('flex items-start gap-2.5 rounded-lg px-3.5 py-3', TONES[tone])}>
      <Icon className="mt-0.5 size-5 shrink-0" aria-hidden /><div className="min-w-0 flex-1 break-words">{children}</div>
      {onRetry && <button type="button" onClick={onRetry} className="font-semibold underline underline-offset-2">Retry</button>}
    </div>
  );
}

export const Empty = ({ icon: Icon = Inbox, children }: { icon?: LucideIcon; children: React.ReactNode }) => (
  <div className="grid justify-items-center gap-2 px-4 py-10 text-center text-muted"><Icon className="size-8 opacity-60" aria-hidden /><p>{children}</p></div>
);
export const Loading = ({ label = 'Loading…' }: { label?: string }) => (
  <div role="status" className="flex items-center justify-center gap-2.5 py-10 text-muted"><Loader2 className="size-5 animate-spin" aria-hidden />{label}</div>
);

type Query = { data?: unknown; loading: boolean; error: string; reload: () => void };
/** Loading, error and empty handling for one request. Old data stays visible while it reloads. */
export function Loaded({ query, empty, message, children }: { query: Query; empty?: boolean; message?: string; children: React.ReactNode }) {
  if (query.error && !query.data) return <div className="p-4"><Banner onRetry={query.reload}>{query.error}</Banner></div>;
  if (!query.data) return <Loading />;
  return <>
    {query.error && <div className="p-4"><Banner onRetry={query.reload}>{query.error}</Banner></div>}
    {empty ? <Empty>{message}</Empty> : children}
  </>;
}

// ---- Forms ----
const control = 'w-full min-h-11 rounded-lg border border-line bg-white px-3 text-base sm:text-[0.9375rem] outline-offset-0 focus-visible:border-brand-bright disabled:bg-page disabled:text-muted aria-invalid:border-bad';
export function Field({ label, hint, icon: Icon, end, children, className }: { label: string; hint?: React.ReactNode; icon?: LucideIcon; end?: React.ReactNode; children: React.ReactElement<{ id?: string; 'aria-describedby'?: string; className?: string }>; className?: string }) {
  const id = React.useId();
  const input = React.cloneElement(children, {
    id,
    'aria-describedby': hint ? `${id}-hint` : undefined,
    className: cx(children.props.className, Icon && 'pl-10', Boolean(end) && 'pr-12')
  });
  return (
    <div className={cx('min-w-0', className)}>
      <label htmlFor={id} className="mb-1 block text-sm font-medium">{label}</label>
      {(Icon || end) ? (
        <span className="relative block">
          {Icon && <Icon aria-hidden className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted" />}
          {input}
          {end && <span className="absolute top-1/2 right-1 -translate-y-1/2">{end}</span>}
        </span>
      ) : input}
      {hint && <p id={`${id}-hint`} className="mt-1 text-sm text-muted">{hint}</p>}
    </div>
  );
}
export const Input = (props: React.InputHTMLAttributes<HTMLInputElement>) => <input {...props} className={cx(control, props.className)} />;
export const TextArea = (props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) => <textarea rows={4} {...props} className={cx(control, 'py-2.5', props.className)} />;
export type Option = string | { value: string; label: string };
export function Select({ options, placeholder, className, ...rest }: Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'children'> & { options: readonly Option[]; placeholder?: string }) {
  const items = options.map((option) => (typeof option === 'string' ? { value: option, label: option } : option));
  const missing = rest.value !== undefined && rest.value !== '' && !items.some((item) => item.value === rest.value);
  return (
    <select {...rest} className={cx(control, 'pr-8', className)}>
      {(placeholder || rest.value === '') && !items.some((item) => item.value === '') && <option value="" disabled>{placeholder || 'Select…'}</option>}
      {missing && <option value={String(rest.value)}>{String(rest.value)}</option>}
      {items.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
    </select>
  );
}
export function SearchBox({ value, onChange, label }: { value: string; onChange: (value: string) => void; label: string }) {
  return (
    <div className="relative w-full sm:w-72">
      <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" aria-hidden />
      <input type="search" aria-label={label} placeholder={label} value={value} onChange={(event) => onChange(event.target.value)} className={cx(control, 'pl-9')} />
    </div>
  );
}
export function Toggle({ label, detail, checked, disabled, onChange }: { label: string; detail?: string; checked: boolean; disabled?: boolean; onChange: (value: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4 py-2">
      <span><span className="block font-medium">{label}</span>{detail && <span className="text-sm text-muted">{detail}</span>}</span>
      <input type="checkbox" role="switch" className="peer sr-only" checked={checked} disabled={disabled} onChange={(event) => onChange(event.target.checked)} />
      <span aria-hidden className="relative h-6 w-11 shrink-0 rounded-full bg-line transition-colors peer-checked:bg-brand peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand-bright peer-disabled:opacity-50 after:absolute after:top-0.5 after:left-0.5 after:size-5 after:rounded-full after:bg-white after:shadow after:transition-transform peer-checked:after:translate-x-5" />
    </label>
  );
}

export function Tabs<T extends string>({ value, options, onChange, label }: { value: T; options: readonly (T | { value: T; label: string })[]; onChange: (value: T) => void; label: string }) {
  return (
    <div role="group" aria-label={label} className="no-print flex max-w-full gap-1 overflow-x-auto rounded-xl border border-line bg-white p-1">
      {options.map((option) => {
        const item = typeof option === 'string' ? { value: option, label: option } : option;
        const active = item.value === value;
        return (
          <button key={item.value} type="button" aria-pressed={active} onClick={() => onChange(item.value)} className={cx('min-h-9 rounded-lg px-3.5 text-sm font-medium whitespace-nowrap transition-colors', active ? 'bg-brand text-white' : 'text-muted hover:bg-tint hover:text-ink')}>{item.label}</button>
        );
      })}
    </div>
  );
}

// ---- Dialogs ----
/** The browser's own dialog keeps keyboard focus inside and closes on Escape. */
export function Dialog({ title, onClose, children, wide }: { title: string; onClose: () => void; children: React.ReactNode; wide?: boolean }) {
  const ref = React.useRef<HTMLDialogElement>(null);
  const titleId = React.useId();
  React.useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
    return () => dialog?.close();
  }, []);
  return (
    <dialog ref={ref} aria-labelledby={titleId} onCancel={(event) => { event.preventDefault(); onClose(); }} className={cx('m-auto max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] overflow-y-auto rounded-2xl bg-white p-0 text-ink shadow-2xl backdrop:bg-navy/60', wide ? 'max-w-3xl' : 'max-w-lg')}>
      <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-line bg-white py-2 pr-2 pl-5">
        <h2 id={titleId} className="text-lg font-semibold">{title}</h2><IconButton icon={X} label="Close" onClick={onClose} />
      </div>
      <div className="p-5">{children}</div>
    </dialog>
  );
}

type Question = { title: string; detail: React.ReactNode; action: string; danger?: boolean };
const ConfirmContext = React.createContext<(question: Question) => Promise<boolean>>(async () => false);
/** `if (await confirm({...}))` before anything that cannot be taken back. */
export const useConfirm = () => React.useContext(ConfirmContext);
export function ConfirmProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = React.useState<{ question: Question; answer: (value: boolean) => void } | null>(null);
  const ask = React.useCallback((question: Question) => new Promise<boolean>((answer) => setOpen({ question, answer })), []);
  const finish = (value: boolean) => { open?.answer(value); setOpen(null); };
  return (
    <ConfirmContext.Provider value={ask}>
      {children}
      {open && <Dialog title={open.question.title} onClose={() => finish(false)}>
        <div className="text-muted">{open.question.detail}</div>
        <div className="mt-6 flex justify-end gap-2">
          <Button kind="outline" autoFocus onClick={() => finish(false)}>Cancel</Button>
          <Button kind={open.question.danger ? 'danger' : 'primary'} onClick={() => finish(true)}>{open.question.action}</Button>
        </div>
      </Dialog>}
    </ConfirmContext.Provider>
  );
}

// ---- Photos ----
export function Photo({ src, alt, className }: { src?: string | null; alt: string; className?: string }) {
  const [failed, setFailed] = React.useState<string | null>(null);
  const [open, setOpen] = React.useState(false);
  if (!src || failed === src) {
    return <div role="img" aria-label={`${alt}: not available`} className={cx('grid place-content-center justify-items-center gap-1 rounded-lg bg-tint p-1 text-center text-xs text-muted', className)}><ImageOff className="size-5" aria-hidden />Unavailable</div>;
  }
  return <>
    <button type="button" aria-label={`Enlarge ${alt}`} onClick={() => setOpen(true)} className={cx('block overflow-hidden rounded-lg bg-tint', className)}>
      <img src={src} alt={alt} loading="lazy" onError={() => setFailed(src)} className="size-full object-cover" />
    </button>
    {open && <Dialog title={alt} wide onClose={() => setOpen(false)}><img src={src} alt={alt} className="mx-auto max-h-[75dvh] rounded-lg object-contain" /></Dialog>}
  </>;
}

// ---- Tables ----
export type Column<T> = { label: string; render: (row: T) => React.ReactNode; right?: boolean };
/** A table on wide screens and a list of cards on phones. The first column is the row's title. */
export function DataTable<T>({ rows, columns, rowKey, message = 'Nothing to show.', pageSize = 25, printAll }: { rows: T[]; columns: Column<T>[]; rowKey: (row: T, index: number) => string; message?: string; pageSize?: number; printAll?: boolean }) {
  const wide = useMediaQuery('(min-width: 768px), print');
  const [page, setPage] = React.useState(0);
  const pages = Math.max(1, Math.ceil(rows.length / pageSize));
  const current = Math.min(page, pages - 1);
  if (!rows.length) return <Empty>{message}</Empty>;
  const start = current * pageSize;
  const visible = printAll ? rows : rows.slice(start, start + pageSize);
  const [first, ...others] = columns;
  return (
    <>
      {wide ? (
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead><tr className="border-b border-line text-sm text-muted">{columns.map((column) => <th key={column.label} scope="col" className={cx('px-4 py-2.5 font-medium whitespace-nowrap', column.right && 'text-right')}>{column.label}</th>)}</tr></thead>
            <tbody>{visible.map((row, index) => (
              <tr key={rowKey(row, start + index)} className="border-b border-line last:border-0 hover:bg-page">
                {columns.map((column) => <td key={column.label} className={cx('px-4 py-2.5 align-middle', column.right && 'text-right')}>{column.render(row)}</td>)}
              </tr>
            ))}</tbody>
          </table>
        </div>
      ) : (
        <ul>{visible.map((row, index) => (
          <li key={rowKey(row, start + index)} className="border-b border-line p-4 last:border-0">
            <div className="font-medium">{first.render(row)}</div>
            <dl className="mt-2 grid gap-1.5 text-sm">{others.map((column) => (
              <div key={column.label} className="flex items-center justify-between gap-4"><dt className="shrink-0 text-muted">{column.label}</dt><dd className="min-w-0 text-right break-words">{column.render(row)}</dd></div>
            ))}</dl>
          </li>
        ))}</ul>
      )}
      {!printAll && pages > 1 && <nav aria-label="Pages" className="no-print flex items-center justify-between gap-3 border-t border-line px-4 py-2 text-sm text-muted">
        <span>{start + 1}–{Math.min(start + pageSize, rows.length)} of {rows.length}</span>
        <span className="flex"><IconButton icon={ChevronLeft} label="Previous page" disabled={current === 0} onClick={() => setPage(current - 1)} /><IconButton icon={ChevronRight} label="Next page" disabled={current >= pages - 1} onClick={() => setPage(current + 1)} /></span>
      </nav>}
    </>
  );
}

export const Details = ({ items }: { items: [string, React.ReactNode][] }) => (
  <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2">{items.map(([label, value]) => (
    <div key={label} className="min-w-0"><dt className="text-sm text-muted">{label}</dt><dd className="font-medium break-words">{value || 'Not provided'}</dd></div>
  ))}</dl>
);
