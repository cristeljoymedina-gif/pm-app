import { ScrollView, Text, TextInput, Pressable, View, StyleSheet } from 'react-native';
import { isOverdue } from '../lib/helpers';

export const Screen = ({ children }) => (
  <ScrollView contentContainerStyle={s.screen} keyboardShouldPersistTaps="handled">{children}</ScrollView>
);
export const Field = ({ label, ...props }) => (
  <View>
    <Text style={s.label}>{label}</Text>
    <TextInput style={s.input} autoCapitalize="none" placeholderTextColor="#777" {...props} />
  </View>
);
export const Button = ({ title, onPress, danger, disabled, style }) => (
  <Pressable
    onPress={onPress}
    disabled={disabled}
    style={[
      s.button,
      danger && { backgroundColor: '#b3261e' },
      disabled && { opacity: 0.5 },
      style,
    ]}
  >
    <Text style={s.buttonText}>{title}</Text>
  </Pressable>
);
export const ErrorText = ({ children }) => (children ? <Text style={s.error}>{children}</Text> : null);
export const Chips = ({ options = [], value, onChange }) => (
  <View style={s.row}>
    {(options ?? []).map(([v, label]) => (
      <Pressable key={String(v)} onPress={() => onChange(v)} style={[s.chip, v === value && s.chipOn]}>
        <Text style={{ color: v === value ? '#fff' : '#16324f' }}>{label}</Text>
      </Pressable>
    ))}
  </View>
);
export const Card = ({ title, lines = [], alert, onPress }) => (
  <Pressable onPress={onPress} style={[s.card, alert && { borderLeftColor: '#b42318' }]}>
    <Text style={s.title}>{title}</Text>
    {lines.map((l, i) => <Text key={i}>{l}</Text>)}
  </Pressable>
);
export const TaskCard = ({ task, onPress }) => (
  <Card title={task.title} alert={isOverdue(task)} onPress={onPress}
    lines={[`${task.status}, ${task.priority} priority`, `Due ${task.deadline}${isOverdue(task) ? ' (OVERDUE)' : ''}`]} />
);
export const Progress = ({ value }) => (
  <View>
    <View style={s.track}><View style={[s.fill, { width: `${value}%` }]} /></View>
    <Text>{value}% complete</Text>
  </View>
);
const s = StyleSheet.create({
  screen: { padding: 16, gap: 12, paddingBottom: 48 },
  label: { fontWeight: '600', marginBottom: 4 },
  input: { borderWidth: 1, borderColor: '#9aa', borderRadius: 8, padding: 12, backgroundColor: '#fff', color: '#111' },
  button: { backgroundColor: '#16324f', borderRadius: 8, padding: 14, alignItems: 'center' },
  buttonText: { color: '#fff', fontWeight: '700' },
  error: { color: '#b42318' },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { borderWidth: 1, borderColor: '#16324f', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6 },
  chipOn: { backgroundColor: '#16324f' },
  card: { backgroundColor: '#fff', padding: 12, borderRadius: 8, borderLeftWidth: 5, borderLeftColor: '#16324f', gap: 4 },
  title: { fontSize: 16, fontWeight: '700' },
  track: { height: 8, backgroundColor: '#dde', borderRadius: 4 },
  fill: { height: 8, backgroundColor: '#1a7f4b', borderRadius: 4 },
});
