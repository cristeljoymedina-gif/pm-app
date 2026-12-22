import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { Screen, Field, Button, ErrorText } from '../components/ui';

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function login() {
    if (!email.trim() || !password) return setError('Enter your email and password.');
    setBusy(true); setError('');
    const { error: e } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (e) { // on success App.js switches screens
      setError(e.message === 'Invalid login credentials' ? 'Wrong email or password.' : e.message);
      setBusy(false);
    }
  }
  return (
    <Screen>
      <Field label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" />
      <Field label="Password" value={password} onChangeText={setPassword} secureTextEntry />
      <ErrorText>{error}</ErrorText>
      <Button title="Log in" onPress={login} disabled={busy} />
      <Button title="Create an account" onPress={() => navigation.navigate('Register')} />
    </Screen>
  );
}
