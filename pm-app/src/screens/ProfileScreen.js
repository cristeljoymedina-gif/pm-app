import { useEffect, useState } from 'react';
import { View, Text, Alert, Platform, StyleSheet } from 'react-native';
import { supabase } from '../lib/supabase';
import { Screen, Field, Button } from '../components/ui';
import { theme } from '../theme/theme';

export default function ProfileScreen() {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      const user = data.session?.user;
      setEmail(user?.email ?? '');
      setName(user?.user_metadata?.name ?? user?.user_metadata?.full_name ?? '');
    });
  }, []);

  async function save() {
    setMessage('');
    if (!name.trim()) {
      setMessage('Name is required.');
      return;
    }
    setSaving(true);
    const { error } = await supabase.auth.updateUser({
      data: { name: name.trim(), full_name: name.trim() },
    });
    setSaving(false);
    setMessage(error ? error.message : 'Name saved.');
  }

  async function performLogout() {
    setMessage('');
    setLoggingOut(true);
    const { error } = await supabase.auth.signOut({ scope: 'local' });
    setLoggingOut(false);
    if (error) {
      setMessage(error.message);
    }
  }

  function logout() {
    if (Platform.OS === 'web') {
      const ok = window.confirm('Are you sure you want to log out?');
      if (ok) {
        performLogout();
      }
      return;
    }

    Alert.alert('Log out', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log out',
        style: 'destructive',
        onPress: performLogout,
      },
    ]);
  }

  return (
    <Screen style={styles.screen}>
      <View style={styles.container}>
        <View style={styles.heroCard}>
          <Text style={styles.heroEyebrow}>ACCOUNT PROFILE</Text>
          <Text style={styles.heroTitle}>{name || 'User Account'}</Text>
          <Text style={styles.heroSubtitle}>{email || 'No email available'}</Text>
        </View>

        <View style={styles.formCard}>
          <Text style={styles.sectionTitle}>Account Details</Text>
          <Text style={styles.metaLabel}>Email</Text>
          <View style={styles.emailBox}>
            <Text style={styles.emailText}>{email || '—'}</Text>
          </View>

          <Field
            label="Display Name"
            autoCapitalize="words"
            value={name}
            onChangeText={setName}
            placeholder="Enter your name"
          />

          {message ? (
            <Text
              style={[
                styles.messageText,
                message === 'Name saved.' ? styles.successText : styles.errorText,
              ]}
            >
              {message}
            </Text>
          ) : null}

          <View style={styles.cardActionRow}>
            <Button
              title={saving ? 'Saving...' : 'Save name'}
              onPress={save}
              disabled={saving}
              style={styles.compactBtn}
            />
          </View>
        </View>

        <View style={styles.footerActionRow}>
          <Button
            title={loggingOut ? 'Logging out...' : 'Log out'}
            danger
            disabled={loggingOut}
            onPress={logout}
            style={styles.compactBtn}
          />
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
  heroCard: {
    backgroundColor: theme.ocean,
    borderRadius: 14,
    padding: 18,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: theme.marigold,
  },
  heroEyebrow: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.2,
    color: theme.marigold,
    marginBottom: 4,
  },
  heroTitle: {
    fontSize: 21,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  heroSubtitle: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.85)',
    marginTop: 4,
  },
  formCard: {
    backgroundColor: theme.surface,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: theme.border,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: theme.ocean,
    marginBottom: 12,
  },
  metaLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: theme.ocean,
    marginBottom: 6,
  },
  emailBox: {
    backgroundColor: theme.surfaceSoft,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginBottom: 12,
  },
  emailText: {
    fontSize: 14,
    color: theme.text,
  },
  messageText: {
    fontSize: 13,
    fontWeight: '600',
    marginTop: 4,
    marginBottom: 8,
  },
  successText: {
    color: theme.success,
  },
  errorText: {
    color: theme.danger,
  },
  cardActionRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 12,
  },
  footerActionRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 14,
  },
  compactBtn: {
    alignSelf: 'flex-end',
    width: 'auto',
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
});