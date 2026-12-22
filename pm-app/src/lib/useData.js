import { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { supabase } from './supabase';

// Reloads every time a screen comes into focus
export function useData() {
  const [data, setData] = useState({ projects: [], tasks: [], loading: true, error: '' });
  useFocusEffect(useCallback(() => {
    let live = true;
    Promise.all([
      supabase.from('projects').select('*').order('created_at'),
      supabase.from('tasks').select('*').order('deadline'),
    ]).then(([p, t]) => live && setData({
      projects: p.data ?? [], tasks: t.data ?? [], loading: false,
      error: (p.error || t.error)?.message ?? '',
    }));
    return () => { live = false; };
  }, []));
  return data;
}
