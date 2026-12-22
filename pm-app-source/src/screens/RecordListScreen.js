import { useState } from 'react';
import { Text } from 'react-native';
import { useData } from '../lib/useData';
import { STATUSES, PRIORITIES, filterTasks, progress, isOverdue } from '../lib/helpers';
import { Screen, Field, Chips, Card, TaskCard, Button, ErrorText } from '../components/ui';

const withAll = (label, list) => [['', label], ...list.map((x) => [x, x])];

export default function RecordListScreen({ navigation, route }) {
  const { projects, tasks, loading, error } = useData();
  const [type, setType] = useState(route.params?.overdue ? 'tasks' : 'projects');
  const [f, setF] = useState({ search: '', status: '', priority: '', projectId: '', overdue: !!route.params?.overdue });
  const set = (k) => (v) => setF((old) => ({ ...old, [k]: v }));
  const open = (id) => navigation.navigate('Details', { type, id });
  const shown = type === 'tasks'
    ? filterTasks(tasks, f)
    : projects.filter((p) => p.name.toLowerCase().includes(f.search.trim().toLowerCase()));

  return (
    <Screen>
      <Chips options={[['projects', 'Projects'], ['tasks', 'Tasks']]} value={type} onChange={setType} />
      <Button title={type === 'tasks' ? 'Add task' : 'Add project'} onPress={() => navigation.navigate('Form', { type })} />
      <Field label="Search" value={f.search} onChangeText={set('search')} />
      {type === 'tasks' && <>
        <Chips options={withAll('Any status', STATUSES)} value={f.status} onChange={set('status')} />
        <Chips options={withAll('Any priority', PRIORITIES)} value={f.priority} onChange={set('priority')} />
        <Chips options={[['', 'All projects'], ...projects.map((p) => [p.id, p.name])]} value={f.projectId} onChange={set('projectId')} />
        <Chips options={[[false, 'All dates'], [true, 'Overdue only']]} value={f.overdue} onChange={set('overdue')} />
      </>}
      <ErrorText>{error}</ErrorText>
      {!shown.length && <Text>{loading ? 'Loading...' : 'No records found.'}</Text>}
      {shown.map((r) => {
        if (type === 'tasks') return <TaskCard key={r.id} task={r} onPress={() => open(r.id)} />;
        const own = tasks.filter((t) => t.project_id === r.id);
        const late = own.filter(isOverdue).length;
        return <Card key={r.id} title={r.name} alert={late > 0} onPress={() => open(r.id)}
          lines={[`${progress(own)}% of ${own.length} tasks completed`, `${late} overdue`]} />;
      })}
    </Screen>
  );
}
