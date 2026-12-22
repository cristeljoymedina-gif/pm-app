import { Text } from 'react-native';
import { useData } from '../lib/useData';
import { STATUSES, isOverdue, progress } from '../lib/helpers';
import { Screen, Card, TaskCard, Button, Progress, ErrorText } from '../components/ui';

export default function DashboardScreen({ navigation }) {
  const { projects, tasks, loading, error } = useData();
  const late = tasks.filter(isOverdue);
  if (loading) return <Screen><Text>Loading...</Text></Screen>;
  return (
    <Screen>
      <ErrorText>{error}</ErrorText>
      <Card title={`${projects.length} projects, ${tasks.length} tasks`}
        lines={STATUSES.map((s) => `${s}: ${tasks.filter((t) => t.status === s).length}`)} />
      <Progress value={progress(tasks)} />
      <Button title="Projects and tasks" onPress={() => navigation.navigate('List')} />
      <Button title={`Overdue tasks (${late.length})`} danger onPress={() => navigation.navigate('List', { overdue: true })} />
      <Button title="Profile" onPress={() => navigation.navigate('Profile')} />
      {late.map((t) => (
        <TaskCard key={t.id} task={t} onPress={() => navigation.navigate('Details', { type: 'tasks', id: t.id })} />
      ))}
    </Screen>
  );
}
