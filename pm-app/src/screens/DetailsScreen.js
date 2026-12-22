import { Alert, Text, View, StyleSheet } from 'react-native';
import { supabase } from '../lib/supabase';
import { useData } from '../lib/useData';
import { confirmDelete, progress, isOverdue } from '../lib/helpers';
import { Screen, Card, TaskCard, Button, Progress } from '../components/ui';
import { theme } from '../theme/theme';

export default function DetailsScreen({ navigation, route }) {
  const { type, id } = route.params;
  const data = useData();
  const record = data[type].find((r) => r.id === id);

  if (!record) {
    return (
      <Screen style={styles.screen}>
        <View style={styles.container}>
          <Text style={styles.statusText}>
            {data.loading ? 'Loading...' : data.error || 'Record not found.'}
          </Text>
        </View>
      </Screen>
    );
  }

  const isTask = type === 'tasks';
  const own = data.tasks.filter((t) => t.project_id === id);
  const lines = isTask
    ? [
        record.description,
        `Project: ${data.projects.find((p) => p.id === record.project_id)?.name ?? '—'}`,
        `Status: ${record.status}`,
        `Priority: ${record.priority}`,
        `Deadline: ${record.deadline}${isOverdue(record) ? ' (OVERDUE)' : ''}`,
      ]
    : [
        record.description,
        `${own.length} tasks, ${own.filter(isOverdue).length} overdue`,
      ];

  const remove = () =>
    confirmDelete(
      isTask ? 'this task' : 'this project and all its tasks',
      async () => {
        const { error } = await supabase.from(type).delete().eq('id', id);
        if (error) Alert.alert('Delete failed', error.message);
        else navigation.goBack();
      }
    );

  return (
    <Screen style={styles.screen}>
      <View style={styles.container}>
        <Card
          title={record.title ?? record.name}
          lines={lines}
          alert={isTask && isOverdue(record)}
        />
        {!isTask && <Progress value={progress(own)} />}

        <View style={styles.actions}>
          <Button
            title="Edit"
            onPress={() => navigation.navigate('Form', { type, record })}
          />
          <Button title="Delete" danger onPress={remove} />
          {!isTask && (
            <Button
              title="Add task to this project"
              onPress={() =>
                navigation.navigate('Form', { type: 'tasks', projectId: id })
              }
            />
          )}
        </View>

        {!isTask &&
          own.map((t) => (
            <TaskCard
              key={t.id}
              task={t}
              onPress={() =>
                navigation.push('Details', { type: 'tasks', id: t.id })
              }
            />
          ))}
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
  statusText: {
    color: theme.text,
    fontSize: 14,
  },
  actions: {
    gap: 8,
    marginVertical: 10,
  },
});