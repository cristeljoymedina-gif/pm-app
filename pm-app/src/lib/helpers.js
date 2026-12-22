import { Alert } from 'react-native';

export const STATUSES = ['Pending', 'In Progress', 'Completed'];
export const PRIORITIES = ['Low', 'Medium', 'High'];

const pad = (n) => String(n).padStart(2, '0');
export const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};
export const validDate = (s) => {
  const d = new Date(`${s}T00:00:00Z`);
  return /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(d) && d.toISOString().startsWith(s);
};
export const isOverdue = (t) => t.status !== 'Completed' && t.deadline < today();
export const progress = (tasks) =>
  tasks.length ? Math.round((100 * tasks.filter((t) => t.status === 'Completed').length) / tasks.length) : 0;

export const filterTasks = (tasks, { search, status, priority, projectId, overdue }) =>
  tasks.filter((t) =>
    `${t.title} ${t.description}`.toLowerCase().includes(search.trim().toLowerCase()) &&
    (!status || t.status === status) &&
    (!priority || t.priority === priority) &&
    (!projectId || t.project_id === projectId) &&
    (!overdue || isOverdue(t)));

export const confirmDelete = (what, onYes) =>
  Alert.alert('Delete', `Delete ${what}? This cannot be undone.`, [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Delete', style: 'destructive', onPress: onYes },
  ]);
