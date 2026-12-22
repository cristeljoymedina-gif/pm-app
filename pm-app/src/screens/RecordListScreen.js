import { useEffect, useState } from 'react';
import { Text, TouchableOpacity, View, StyleSheet } from 'react-native';
import { useData } from '../lib/useData';
import { STATUSES, PRIORITIES, filterTasks, progress, isOverdue } from '../lib/helpers';
import { Screen, Field, Chips, Card, TaskCard, Button, ErrorText } from '../components/ui';
import { theme } from '../theme/theme';

const withAll = (label, list) => [['', label], ...list.map((x) => [x, x])];

export default function RecordListScreen({ navigation, route }) {
  const { projects, tasks, loading, error } = useData();
  const [type, setType] = useState(route.params?.overdue || route.params?.status ? 'tasks' : 'projects');
  const [f, setF] = useState({
    search: '',
    status: route.params?.status || '',
    priority: '',
    projectId: '',
    overdue: !!route.params?.overdue,
  });

  useEffect(() => {
    const nextOverdue = !!route.params?.overdue;
    const nextStatus = route.params?.status || '';
    if (nextOverdue || nextStatus) {
      setType('tasks');
    }
    setF((old) => ({
      ...old,
      overdue: nextOverdue,
      status: nextStatus,
    }));
  }, [route.params?.overdue, route.params?.status]);

  const set = (k) => (v) => setF((old) => ({ ...old, [k]: v }));
  const open = (id) => navigation.navigate('Details', { type, id });
  const shown =
    type === 'tasks'
      ? filterTasks(tasks, f)
      : projects.filter((p) =>
        p.name.toLowerCase().includes(f.search.trim().toLowerCase())
      );

  return (
    <Screen style={styles.screen}>
      <View style={styles.container}>
        <TouchableOpacity
          onPress={() =>
            navigation.canGoBack()
              ? navigation.goBack()
              : navigation.navigate('Dashboard')
          }
          style={styles.backBtn}
        >
          <Text style={styles.backBtnText}>Back</Text>
        </TouchableOpacity>

        <ErrorText>{error}</ErrorText>

        <View style={styles.actionRow}>
          <Chips
            options={[['projects', 'Projects'], ['tasks', 'Tasks']]}
            value={type}
            onChange={setType}
          />

          <Button
            title={type === 'projects' ? '+ Add project' : '+ Add task'}
            onPress={() =>
              navigation.navigate('Form', {
                type,
                defaultProjectId: f.projectId || projects[0]?.id,
              })
            }
            style={styles.addBtn}
          />
        </View>

        <Field
          label="Search"
          value={f.search}
          onChangeText={set('search')}
          placeholder="Search..."
        />

        {type === 'tasks' && (
          <>
            <Chips
              items={withAll('All status', STATUSES)}
              value={f.status}
              onChange={set('status')}
            />
            <Chips
              items={withAll('All priority', PRIORITIES)}
              value={f.priority}
              onChange={set('priority')}
            />
            <Chips
              items={withAll('All projects', projects.map((p) => p.name))}
              value={projects.find((p) => p.id === f.projectId)?.name || ''}
              onChange={(name) =>
                set('projectId')(projects.find((p) => p.name === name)?.id || '')
              }
            />
            <Chips
              items={[['', 'All'], ['1', 'Overdue']]}
              value={f.overdue ? '1' : ''}
              onChange={(v) => set('overdue')(!!v)}
            />
          </>
        )}

        {loading ? (
          <Text style={styles.statusText}>Loading...</Text>
        ) : shown.length === 0 ? (
          <Text style={styles.statusText}>No records found.</Text>
        ) : type === 'projects' ? (
          shown.map((p) => {
            const pTasks = tasks.filter((t) => t.project_id === p.id);
            const lateCount = pTasks.filter(isOverdue).length;
            return (
              <Card
                key={p.id}
                title={p.name}
                subtitle={`${pTasks.length} tasks · ${Math.round(progress(pTasks))}% done${lateCount ? ` · ${lateCount} overdue` : ''
                  }`}
                onPress={() => open(p.id)}
              />
            );
          })
        ) : (
          shown.map((t) => (
            <TaskCard key={t.id} task={t} onPress={() => open(t.id)} />
          ))
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: theme.cream,
    padding: 16,
  },
  container: {
    width: '100%',
    maxWidth: 920,
    alignSelf: 'center',
    gap: 12,
  },
  actionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  addBtn: {
    alignSelf: 'flex-start',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  backBtn: {
    alignSelf: 'flex-start',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border
  },
  backBtnText: {
    color: theme.ocean,
    fontWeight: '700',
    fontSize: 13,
  },
  statusText: {
    color: theme.text,
    marginTop: 8,
    fontSize: 14,
  },
});