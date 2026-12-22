import { useState } from 'react';
import { Text } from 'react-native';
import { supabase } from '../lib/supabase';
import { useData } from '../lib/useData';
import { STATUSES, PRIORITIES, today, validDate } from '../lib/helpers';
import { Screen, Field, Chips, Button, ErrorText } from '../components/ui';

const pairs = (list) => list.map((x) => [x, x]);

export default function FormScreen({ navigation, route }) {
  const { type, record, projectId } = route.params;
  const isTask = type === 'tasks';
  const { projects } = useData();
  const [f, setF] = useState(record ?? (isTask
    ? { title: '', description: '', project_id: projectId ?? '', priority: 'Medium', status: 'Pending', deadline: today() }
    : { name: '', description: '' }));
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (v) => setF((old) => ({ ...old, [k]: v }));
  const key = isTask ? 'title' : 'name';

  async function save() {
    if (!f[key].trim()) return setError(`${isTask ? 'Title' : 'Name'} is required.`);
    if (isTask && !f.project_id) return setError('Choose a project. Create one first if none are listed.');
    if (isTask && !validDate(f.deadline)) return setError('Deadline must be a real date: YYYY-MM-DD.');
    setBusy(true);
    const { id, user_id, created_at, ...values } = f;
    values[key] = values[key].trim();
    const q = record
      ? supabase.from(type).update(values).eq('id', record.id)
      : supabase.from(type).insert(values);
    const { error: e } = await q.select().single();
    if (e) { setError(e.message); setBusy(false); } else navigation.goBack();
  }
  return (
    <Screen>
      <Field label={isTask ? 'Title *' : 'Name *'} autoCapitalize="sentences" value={f[key]} onChangeText={set(key)} />
      <Field label="Description" autoCapitalize="sentences" multiline value={f.description} onChangeText={set('description')} />
      {isTask && <>
        <Text>Project *</Text>
        <Chips options={projects.map((p) => [p.id, p.name])} value={f.project_id} onChange={set('project_id')} />
        <Text>Priority</Text>
        <Chips options={pairs(PRIORITIES)} value={f.priority} onChange={set('priority')} />
        <Text>Status</Text>
        <Chips options={pairs(STATUSES)} value={f.status} onChange={set('status')} />
        <Field label="Deadline * (YYYY-MM-DD)" value={f.deadline} onChangeText={set('deadline')} />
      </>}
      <ErrorText>{error}</ErrorText>
      <Button title="Save" onPress={save} disabled={busy} />
    </Screen>
  );
}
