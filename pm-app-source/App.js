import { useEffect, useState } from 'react';
import { ActivityIndicator } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { supabase } from './src/lib/supabase';
import Login from './src/screens/LoginScreen';
import Register from './src/screens/RegisterScreen';
import Dashboard from './src/screens/DashboardScreen';
import List from './src/screens/RecordListScreen';
import Form from './src/screens/FormScreen';
import Details from './src/screens/DetailsScreen';
import Profile from './src/screens/ProfileScreen';

const Stack = createNativeStackNavigator();

export default function App() {
  const [session, setSession] = useState(undefined);
  useEffect(() => {
    // fires with the saved session on startup, then on every login and logout
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);
  if (session === undefined) return <ActivityIndicator style={{ flex: 1 }} />;
  return (
    <NavigationContainer>
      <Stack.Navigator>
        {session ? <>
          <Stack.Screen name="Dashboard" component={Dashboard} />
          <Stack.Screen name="List" component={List} options={{ title: 'Records' }} />
          <Stack.Screen name="Form" component={Form} options={{ title: 'Add / Edit' }} />
          <Stack.Screen name="Details" component={Details} />
          <Stack.Screen name="Profile" component={Profile} />
        </> : <>
          <Stack.Screen name="Login" component={Login} />
          <Stack.Screen name="Register" component={Register} />
        </>}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
