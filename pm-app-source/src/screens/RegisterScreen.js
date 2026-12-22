import { useState } from 'react';
import { Alert } from 'react-native';
import { supabase } from '../lib/supabase';
import { Screen, Field, Button, ErrorText } from '../components/ui';

export default function RegisterScreen({ navigation }) {
  const [f, setF] = useState({ name: '', email: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const bind = (k) => ({ value: f[k], onChangeText: (v) => setF({ ...f, [k]: v }) });

  async function register() {
    if (!f.name.trim() || !f.email.trim() || !f.password || !f.confirm) return setError('All fields are required.');
    if (!/^\S+@\S+\.\S+$/.test(f.email.trim())) return setError('Enter a valid email.');
    if (f.password.length < 6) return setError('Password needs at least 6 characters.');
    if (f.password !== f.confirm) return setError('Passwords do not match.');
    setBusy(true); setError('');
    const { data, error: e } = await supabase.auth.signUp({
      email: f.email.trim(), password: f.password, options: { data: { name: f.name.trim() } },
    });
    if (e) { setError(e.message); setBusy(false); }
    else if (!data.session) {
      Alert.alert('Check your email', 'Confirm your address, then log in.');
      navigation.goBack();
    }
  }
  return (
    <Screen>
      <Field label="Name" autoCapitalize="words" {...bind('name')} />
      <Field label="Email" keyboardType="email-address" {...bind('email')} />
      <Field label="Password" secureTextEntry {...bind('password')} />
      <Field label="Confirm password" secureTextEntry {...bind('confirm')} />
      <ErrorText>{error}</ErrorText>
      <Button title="Register" onPress={register} disabled={busy} />
    </Screen>
  );
}
