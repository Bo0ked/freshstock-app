import { useCallback, useEffect, useState } from 'react';
import { supabase, configError } from '../lib/supabase';
import { fetchProfile } from '../lib/api';

// สถานะ: config | loading | signedOut | noProfile | inactive | error | ready
export function useAuth() {
  const [session, setSession] = useState(undefined); // undefined = ยังโหลดไม่เสร็จ
  const [profile, setProfile] = useState(null);
  const [profileState, setProfileState] = useState('idle');
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!supabase) return undefined;
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);

  const userId = session?.user?.id ?? null;

  // โหลดโปรไฟล์ใหม่โดยไม่เปลี่ยนสถานะเป็น loading (ไม่กระพริบหน้าจอ)
  const refreshProfile = useCallback(async () => {
    if (!userId) return;
    try {
      const p = await fetchProfile(userId);
      setProfile(p);
      setProfileState(p ? 'ok' : 'missing');
      setError(null);
    } catch (e) {
      setError(e.message);
      setProfileState('error');
    }
  }, [userId]);

  useEffect(() => {
    if (!userId) {
      setProfile(null);
      setProfileState('idle');
      return undefined;
    }
    let cancelled = false;
    setProfileState('loading');
    fetchProfile(userId)
      .then((p) => {
        if (cancelled) return;
        setProfile(p);
        setProfileState(p ? 'ok' : 'missing');
      })
      .catch((e) => {
        if (cancelled) return;
        setError(e.message);
        setProfileState('error');
      });
    return () => {
      cancelled = true;
    };
  }, [userId]);

  let status;
  if (configError) status = 'config';
  else if (session === undefined) status = 'loading';
  else if (!session) status = 'signedOut';
  else if (profileState === 'loading' || profileState === 'idle') status = 'loading';
  else if (profileState === 'missing') status = 'noProfile';
  else if (profileState === 'error') status = 'error';
  else if (!profile.active) status = 'inactive';
  else status = 'ready';

  const signIn = () =>
    supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin },
    });

  const signOut = () => supabase.auth.signOut();

  return { status, profile, session, error, signIn, signOut, refreshProfile };
}
