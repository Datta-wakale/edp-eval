import {useId, useRef, useState} from 'react';
import type {FormEvent} from 'react';

import styles from './styles.module.css';

export type EntryStatus = 'Open' | 'In progress' | 'Done';
export type Priority = 'Low' | 'Medium' | 'High';

export type Entry = {
  id: string;
  title: string;
  assignee: string;
  priority: Priority;
  status: EntryStatus;
  dueDate: string;
  createdAt: number;
};

export type TeamMember = {
  name: string;
  initials: string;
  role: string;
  color: string;
};

type FormValues = Omit<Entry, 'id' | 'createdAt'>;
type FormErrors = Partial<Record<keyof FormValues, string>>;

const PRIORITIES: readonly Priority[] = ['Low', 'Medium', 'High'];
const STATUSES: readonly EntryStatus[] = ['Open', 'In progress', 'Done'];

function validate(values: FormValues): FormErrors {
  const errors: FormErrors = {};
  if (values.title.trim().length < 3) {
    errors.title = 'Enter a title with at least 3 characters.';
  }
  if (!values.assignee) {
    errors.assignee = 'Choose an assignee.';
  }
  return errors;
}

export default function EntryForm({
  team,
  onSubmit,
}: {
  team: readonly TeamMember[];
  onSubmit: (entry: FormValues) => void;
}) {
  const formId = useId();
  const titleRef = useRef<HTMLInputElement>(null);
  const assigneeRef = useRef<HTMLSelectElement>(null);
  const [title, setTitle] = useState('');
  const [assignee, setAssignee] = useState('');
  const [priority, setPriority] = useState<Priority>('Medium');
  const [status, setStatus] = useState<EntryStatus>('Open');
  const [dueDate, setDueDate] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = {title, assignee, priority, status, dueDate};
    const nextErrors = validate(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      if (nextErrors.title) {
        titleRef.current?.focus();
      } else {
        assigneeRef.current?.focus();
      }
      return;
    }
    onSubmit({...values, title: title.trim()});
    setTitle('');
    setAssignee('');
    setPriority('Medium');
    setStatus('Open');
    setDueDate('');
    setErrors({});
    titleRef.current?.focus();
  }

  
  return (
    <section className={styles.formCard} aria-labelledby={`${formId}-heading`}>
      <div className={styles.sectionHeading}>
        <div>
          <span className={styles.sectionIcon} aria-hidden="true">＋</span>
          <div><h2 id={`${formId}-heading`}>Add a task</h2><p>Capture the next thing your team needs to do.</p></div>
        </div>
        <span className={styles.requiredNote}>* Required</span>
      </div>
      <form className={styles.entryForm} noValidate onSubmit={handleSubmit}>
        <div className={styles.formGrid}>
          <div className={styles.field}>
            <label htmlFor={`${formId}-title`}>Title <span aria-hidden="true">*</span></label>
            <input
              ref={titleRef}
              id={`${formId}-title`}
              type="text"
              value={title}
              onChange={(event) => {
                setTitle(event.target.value);
                if (errors.title) setErrors((current) => ({...current, title: undefined}));
              }}
              placeholder="e.g. Prepare project brief"
              aria-invalid={Boolean(errors.title)}
              aria-describedby={errors.title ? `${formId}-title-error` : undefined}
            />
            {errors.title && <span className={styles.fieldError} id={`${formId}-title-error`}>{errors.title}</span>}
          </div>
          <div className={styles.field}>
            <label htmlFor={`${formId}-assignee`}>Assignee <span aria-hidden="true">*</span></label>
            <select
              ref={assigneeRef}
              id={`${formId}-assignee`}
              value={assignee}
              onChange={(event) => {
                setAssignee(event.target.value);
                if (errors.assignee) setErrors((current) => ({...current, assignee: undefined}));
              }}
              aria-invalid={Boolean(errors.assignee)}
              aria-describedby={errors.assignee ? `${formId}-assignee-error` : undefined}>
              <option value="">Choose a teammate</option>
              {team.map((member) => <option key={member.name} value={member.name}>{member.name}</option>)}
            </select>
            {errors.assignee && <span className={styles.fieldError} id={`${formId}-assignee-error`}>{errors.assignee}</span>}
          </div>
          <fieldset className={styles.field}>
            <legend>Priority</legend>
            <div className={styles.segmented}>
              {PRIORITIES.map((option) => (
                <label className={styles.segmentOption} key={option}>
                  <input
                    type="radio"
                    name={`${formId}-priority`}
                    value={option}
                    checked={priority === option}
                    onChange={() => setPriority(option)}
                  />
                  <span>{option}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className={styles.field}>
            <label htmlFor={`${formId}-status`}>Status</label>
            <select
              id={`${formId}-status`}
              value={status}
              onChange={(event) => {
                const nextStatus = STATUSES.find((option) => option === event.target.value);
                if (nextStatus) setStatus(nextStatus);
              }}>
              {STATUSES.map((option) => <option key={option} value={option}>{option}</option>)}
            </select>
          </div>
          <div className={styles.field}>
            <label htmlFor={`${formId}-due`}>Due date <span className={styles.optionalLabel}>Optional</span></label>
            <input id={`${formId}-due`} type="date" value={dueDate} onChange={(event) => setDueDate(event.target.value)} />
          </div>
          <div className={styles.submitCell}>
            <button className={styles.primaryButton} type="submit"><span aria-hidden="true">＋</span> Add task</button>
          </div>
        </div>
      </form>
    </section>
  );
}
