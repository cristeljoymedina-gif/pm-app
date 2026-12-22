import { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { supabase } from '../lib/supabase';
import { useData } from '../lib/useData';
import { STATUSES, PRIORITIES, today, validDate } from '../lib/helpers';
import { Screen, Field, Chips, Button, ErrorText } from '../components/ui';
import { theme } from '../theme/theme';

const pairs = (list) => list.map((x) => [x, x]);

export default function FormScreen({ navigation, route }) {
  const { type, record, projectId, defaultProjectId } = route.params || {};
  const isTask = type === 'tasks';
  const initialProjectId = record?.project_id ?? projectId ?? defaultProjectId ?? '';
  const { projects } = useData();
  const [f, setF] = useState(
    record ??
      (isTask
        ? {
            title: '',
            description: '',
            project_id: initialProjectId,
            priority: 'Medium',
            status: 'Pending',
            deadline: today(),
          }
        : { name: '', description: '' })
  );
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (v) => setF((old) => ({ ...old, [k]: v }));
  const key = isTask ? 'title' : 'name';

  async function save() {
    setError('');
    if (!f[key]?.trim()) {
      return setError(`${isTask ? 'Title' : 'Name'} is required.`);
    }
    if (isTask && !f.project_id) {
      return setError('Choose a project. Create one first if none are listed.');
    }
    if (isTask && !validDate(f.deadline)) {
      return setError('Deadline must be a real date: YYYY-MM-DD.');
    }
    setBusy(true);
    const { id, user_id, created_at, ...values } = f;
    values[key] = values[key].trim();
    const q = record
      ? supabase.from(type).update(values).eq('id', record.id)
      : supabase.from(type).insert(values);
    const { error: e } = await q.select().single();
    if (e) {
      setError(e.message);
      setBusy(false);
    } else {
      navigation.goBack();
    }
  }

  return (
    <Screen style={styles.screen}>
      <View style={styles.container}>
        <View style={styles.card}>
          <Text style={styles.heading}>
            {record
              ? isTask
                ? 'Edit Task'
                : 'Edit Project'
              : isTask
              ? 'New Task'
              : 'New Project'}
          </Text>

          <Field
            label={isTask ? 'Title *' : 'Name *'}
            autoCapitalize="sentences"
            value={f[key]}
            onChangeText={set(key)}
            placeholder={isTask ? 'Enter task title' : 'Enter project name'}
          />

          <Field
            label="Description"
            autoCapitalize="sentences"
            multiline
            value={f.description}
            onChangeText={set('description')}
            placeholder="Optional description"
          />

          {isTask && (
            <>
              <Text style={styles.label}>Project </Text>
              <Chips
                options={projects.map((p) => [p.id, p.name])}
                value={f.project_id}
                onChange={set('project_id')}
              />

              <Text style={styles.label}>Priority</Text>
              <Chips
                options={pairs(PRIORITIES)}
                value={f.priority}
                onChange={set('priority')}
              />

              <Text style={styles.label}>Status</Text>
              <Chips
                options={pairs(STATUSES)}
                value={f.status}
                onChange={set('status')}
              />

              <Field
                label="Deadline * (YYYY-MM-DD)"
                value={f.deadline}
                onChangeText={set('deadline')}
              />
            </>
          )}

          <ErrorText>{error}</ErrorText>
          <Button title="Save" onPress={save} disabled={busy} />
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: theme.cream,
    paddingHorizontal: 16,
    paddingVertical: 18,
  },
  container: {
    width: '100%',
    maxWidth: 920,
    alignSelf: 'center',
  },
  card: {
    backgroundColor: theme.surface,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: theme.border,
  },
  heading: {
    fontSize: 18,
    fontWeight: '800',
    color: theme.ocean,
    marginBottom: 12,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: theme.ocean,
    marginTop: 8,
    marginBottom: 4,
  },
});