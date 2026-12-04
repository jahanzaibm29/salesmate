import { useCallback, useState } from 'react';

interface Profile {
  name: string;
  description: string;
}

export interface ProfileState extends Profile {
  update: (patch: Partial<Profile>) => void;
  clear: () => void;
}

const EMPTY: Profile = { name: '', description: '' };

/** Shopkeeper-entered business identity, stored per app in localStorage. */
export function useProfile(appId: string): ProfileState {
  const key = `salesmate:${appId}:profile`;
  const [profile, setProfile] = useState<Profile>(() => {
    try {
      return { ...EMPTY, ...JSON.parse(localStorage.getItem(key) ?? '{}') };
    } catch {
      return EMPTY;
    }
  });

  const update = useCallback(
    (patch: Partial<Profile>) =>
      setProfile((p) => {
        const next = { ...p, ...patch };
        localStorage.setItem(key, JSON.stringify(next));
        return next;
      }),
    [key],
  );

  const clear = useCallback(() => {
    localStorage.removeItem(key);
    setProfile(EMPTY);
  }, [key]);

  return { ...profile, update, clear };
}
