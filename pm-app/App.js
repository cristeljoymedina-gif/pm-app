import 'react-native-gesture-handler';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Platform,
} from 'react-native';
import { NavigationContainer, DefaultTheme, DrawerActions } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createDrawerNavigator, DrawerContentScrollView } from '@react-navigation/drawer';
import { supabase } from './src/lib/supabase';
import { theme } from './src/theme/theme';

import Login from './src/screens/LoginScreen';
import Register from './src/screens/RegisterScreen';
import Dashboard from './src/screens/DashboardScreen';
import List from './src/screens/RecordListScreen';
import Form from './src/screens/FormScreen';
import Details from './src/screens/DetailsScreen';
import Profile from './src/screens/ProfileScreen';

const Stack = createNativeStackNavigator();
const Drawer = createDrawerNavigator();

const navTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: theme.cream,
    card: theme.ocean,
    text: theme.text,
    border: theme.border,
    primary: theme.marigold,
  },
};

const sharedHeaderOptions = {
  headerStyle: { backgroundColor: theme.ocean },
  headerTintColor: '#FFFFFF',
  headerTitleStyle: { fontWeight: '700', fontSize: 18 },
  contentStyle: { backgroundColor: theme.cream },
};

function DrawerMenuButton({ navigation }) {
  return (
    <TouchableOpacity
      onPress={() => navigation.dispatch(DrawerActions.openDrawer())}
      style={styles.menuBtn}
      accessibilityLabel="Open navigation menu"
    >
      <View style={styles.horizontalBarsWrap}>
        <View style={styles.horizontalBar} />
        <View style={styles.horizontalBar} />
        <View style={styles.horizontalBar} />
      </View>
    </TouchableOpacity>
  );
}

function HeaderBackButton({ navigation }) {
  return (
    <TouchableOpacity
      onPress={() =>
        navigation.canGoBack()
          ? navigation.goBack()
          : navigation.navigate('Dashboard')
      }
    >
    </TouchableOpacity>
  );
}

function MainStack() {
  return (
    <Stack.Navigator screenOptions={sharedHeaderOptions}>
      <Stack.Screen
        name="Dashboard"
        component={Dashboard}
        options={({ navigation }) => ({
          title: 'Dashboard',
          headerLeft: () => <DrawerMenuButton navigation={navigation} />,
        })}
      />
      <Stack.Screen
        name="List"
        component={List}
        options={({ navigation, route }) => ({
          title: route.params?.overdue ? 'Overdue Tasks' : 'Projects & Tasks',
          headerLeft: () => (
            <View style={styles.headerLeftRow}>
              <DrawerMenuButton navigation={navigation} />
              <HeaderBackButton navigation={navigation} />
            </View>
          ),
        })}
      />
      <Stack.Screen
        name="Form"
        component={Form}
        options={{ title: 'Add / Edit' }}
      />
      <Stack.Screen
        name="Details"
        component={Details}
        options={{ title: 'Details' }}
      />
      <Stack.Screen
        name="Profile"
        component={Profile}
        options={({ navigation }) => ({
          title: 'Profile',
          headerLeft: () => (
            <View style={styles.headerLeftRow}>
              <DrawerMenuButton navigation={navigation} />
              <HeaderBackButton navigation={navigation} />
            </View>
          ),
        })}
      />
    </Stack.Navigator>
  );
}

function getActiveSection(state) {
  const mainRoute = state?.routes?.find((r) => r.name === 'Main');
  const nestedState = mainRoute?.state;
  const activeRoute = nestedState?.routes?.[nestedState.index];
  if (!activeRoute || activeRoute.name === 'Dashboard') return 'dashboard';
  if (activeRoute.name === 'List') {
    return activeRoute.params?.overdue ? 'overdue' : 'projects';
  }
  if (activeRoute.name === 'Profile') return 'profile';
  return 'dashboard';
}

function CustomDrawerContent({ navigation, state, session }) {
  const activeSection = getActiveSection(state);

  const goTo = (screenName, params) => {
    navigation.closeDrawer();
    navigation.navigate('Main', {
      screen: screenName,
      params,
    });
  };

  const performSignOut = async () => {
    const { error } = await supabase.auth.signOut({ scope: 'local' });
    if (error) {
      if (Platform.OS === 'web') {
        window.alert(error.message);
      } else {
        Alert.alert('Error', error.message);
      }
    }
  };

  const handleSignOut = () => {
    if (Platform.OS === 'web') {
      if (window.confirm('Are you sure you want to log out?')) {
        performSignOut();
      }
    } else {
      Alert.alert('Log out', 'Are you sure you want to log out?', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Log out', style: 'destructive', onPress: performSignOut },
      ]);
    }
  };

  const displayName =
    session?.user?.user_metadata?.name ||
    session?.user?.user_metadata?.full_name ||
    'User';
  const userEmail = session?.user?.email || 'User';

  const navItems = [
    { key: 'dashboard', label: 'Dashboard', screen: 'Dashboard', params: undefined },
    { key: 'projects', label: 'Projects and tasks', screen: 'List', params: { overdue: false, status: '' } },
    { key: 'overdue', label: 'Overdue tasks', screen: 'List', params: { overdue: true, status: '' } },
    { key: 'profile', label: 'Profile', screen: 'Profile', params: undefined },
  ];

  return (
    <DrawerContentScrollView contentContainerStyle={styles.drawerContainer}>
      <View>
        <View style={styles.drawerHeader}>
          <View style={styles.drawerLogo}>
            <Text style={styles.drawerLogoText}>{displayName.charAt(0).toUpperCase()}</Text>
          </View>
          <Text style={styles.drawerTitle} numberOfLines={1}>
            {displayName}
          </Text>
          <Text style={styles.drawerEmail} numberOfLines={1}>
            {userEmail}
          </Text>
        </View>

        <View style={styles.drawerMenu}>
          {navItems.map((item) => {
            const isActive = activeSection === item.key;
            return (
              <TouchableOpacity
                key={item.key}
                style={[styles.drawerItem, isActive && styles.drawerItemActive]}
                onPress={() => goTo(item.screen, item.params)}
                activeOpacity={0.8}
              >
                <Text
                  style={[
                    styles.drawerItemText,
                    isActive && styles.drawerItemTextActive,
                  ]}
                >
                  {item.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <TouchableOpacity style={styles.logoutBtn} onPress={handleSignOut}>
        <Text style={styles.logoutText}>Log out</Text>
      </TouchableOpacity>
    </DrawerContentScrollView>
  );
}

function AuthedDrawer({ session }) {
  return (
    <Drawer.Navigator
      drawerContent={(props) => (
        <CustomDrawerContent {...props} session={session} />
      )}
      screenOptions={{
        headerShown: false,
        drawerStyle: {
          backgroundColor: theme.cream,
          width: 270,
        },
      }}
    >
      <Drawer.Screen name="Main" component={MainStack} />
    </Drawer.Navigator>
  );
}

export default function App() {
  const [session, setSession] = useState(undefined);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);
  console.log('RENDER SESSION:', session);
  if (session === undefined) {
    return (
      <View style={styles.loaderWrap}>
        <ActivityIndicator size="large" color={theme.ocean} />
      </View>
    );
  }

  return (
    <NavigationContainer theme={navTheme}>
      {session ? (
        <AuthedDrawer session={session} />
      ) : (
        <Stack.Navigator screenOptions={sharedHeaderOptions}>
          <Stack.Screen
            name="Login"
            component={Login}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="Register"
            component={Register}
            options={{ headerShown: false }}
          />
        </Stack.Navigator>
      )}
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  loaderWrap: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.cream,
  },
  headerLeftRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuBtn: {
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginRight: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  horizontalBarsWrap: {
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 4,
  },
  horizontalBar: {
    width: 22,
    height: 3,
    borderRadius: 2,
    backgroundColor: theme.marigold,
  },
  backHeaderBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    marginRight: 10,
    borderRadius: 7,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
  },
  backHeaderText: {
    fontSize: 13,
    color: '#FFFFFF',
    fontWeight: '700',
  },
  drawerContainer: {
    flexGrow: 1,
    padding: 16,
    backgroundColor: theme.cream,
    justifyContent: 'space-between',
  },
  drawerHeader: {
    backgroundColor: theme.ocean,
    borderRadius: 14,
    padding: 18,
    marginBottom: 18,
    borderLeftWidth: 4,
    borderLeftColor: theme.marigold,
  },
  drawerLogo: {
    width: 42,
    height: 42,
    borderRadius: 10,
    backgroundColor: theme.marigold,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  drawerLogoText: {
    fontSize: 21,
    fontWeight: '900',
    color: theme.ocean,
  },
  drawerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  drawerEmail: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 2,
  },
  drawerMenu: {
    gap: 8,
  },
  drawerItem: {
    backgroundColor: theme.surface,
    borderColor: theme.border,
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 13,
    paddingHorizontal: 14,
  },
  drawerItemActive: {
    backgroundColor: theme.ocean,
    borderColor: theme.ocean,
    borderLeftWidth: 4,
    borderLeftColor: theme.marigold,
  },
  drawerItemText: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.ocean,
  },
  drawerItemTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  logoutBtn: {
    backgroundColor: theme.surface,
    borderWidth: 1.5,
    borderColor: theme.ocean,
    borderRadius: 10,
    paddingVertical: 11,
    alignItems: 'center',
    marginTop: 20,
  },
  logoutText: {
    color: theme.ocean,
    fontWeight: '700',
    fontSize: 14,
  },
});