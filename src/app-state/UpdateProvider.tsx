import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { checkForUpdate } from '../services/updater';

export type UpdateInfo = NonNullable<Awaited<ReturnType<typeof checkForUpdate>>>;
type Status = 'idle' | 'checking' | 'available' | 'up-to-date' | 'error';

type Ctx = { update: UpdateInfo | null; status: Status; check: () => Promise<void> };
const UpdateContext = createContext<Ctx | null>(null);

export function UpdateProvider({ autoCheck, children }: { autoCheck: boolean; children: ReactNode }) {
  const [update, setUpdate] = useState<UpdateInfo | null>(null);
  const [status, setStatus] = useState<Status>('idle');
  const didAutoCheck = useRef(false);

  const check = useCallback(async () => {
    setStatus('checking');
    try {
      const result = await checkForUpdate();
      setUpdate(result ?? null);
      setStatus(result ? 'available' : 'up-to-date');
    } catch (e) {
      console.error('Update check failed', e);
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    if (autoCheck && !didAutoCheck.current) {
      didAutoCheck.current = true;
      check();
    }
  }, [autoCheck, check]);

  return <UpdateContext.Provider value={{ update, status, check }}>{children}</UpdateContext.Provider>;
}

export function useUpdate() {
  const ctx = useContext(UpdateContext);
  if (!ctx) throw new Error('useUpdate must be used inside UpdateProvider');
  return ctx;
}