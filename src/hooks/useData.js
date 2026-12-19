import { useCallback, useEffect, useState } from 'react';
import { fetchAll } from '../lib/api';

export const EMPTY_DATA = { lists: [], items: [], prices: {}, edits: [], users: [] };

// โหลดข้อมูลจาก Supabase และให้ reload() หลังทุกการเขียน
export function useData(role) {
  const [data, setData] = useState(EMPTY_DATA);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const reload = useCallback(async () => {
    try {
      setData(await fetchAll(role));
      setError(null);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [role]);

  useEffect(() => {
    reload();
  }, [reload]);

  return { data, loading, error, reload };
}
