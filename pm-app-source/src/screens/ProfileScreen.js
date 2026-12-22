import { useEffect, useState } from 'react';
import { Text } from 'react-native';
import { supabase } from '../lib/supabase';
import { Screen, Field, Button } from '../components/ui';

export default function ProfileScreen() {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setEmail(data.session?.user.email ?? '');
      setName(data.session?.user.user_metadata.name ?? '');
    });
  }, []);
  async function save() {
    if (!name.trim()) return setMessage('Name is required.');
    const { error } = await supabase.auth.updateUser({ data: { name: name.trim() } });
    setMessage(error ? error.message : 'Name saved.');
  }
  async function logout() {
    const { error } = await supabase.auth.signOut({ scope: 'local' });
    if (error) setMessage(error.message);
  }
  return (
    <Screen>
      <Text>Email: {email}</Text>
      <Field label="Name" autoCapitalize="words" value={name} onChangeText={setName} />
      <Text>{message}</Text>
      <Button title="Save name" onPress={save} />
      <Button title="Log out" danger onPress={logout} />
    </Screen>
  );
}
