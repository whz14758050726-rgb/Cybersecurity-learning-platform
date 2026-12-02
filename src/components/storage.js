import { useCallback, useEffect, useState } from 'react';

// 本期用 localStorage 占位；以后换成 Supabase（profiles / progress 表）时只需改这个文件。
export const PROGRESS_KEY = 'xiaodi.progress.v1'; // { [lessonId]: { status, videoConfirmedAt, updatedAt } }
export const ETHICS_KEY = 'xiaodi.ethics.v1'; // { consentSignedAt, passedAt }
const EVT = 'xiaodi-storage';

function read(key) {
  if (typeof window === 'undefined') return {};
  try { return JSON.parse(window.localStorage.getItem(key) || '{}') || {}; } catch { return {}; }
}
function write(key, value) {
  window.localStorage.setItem(key, JSON.stringify(value));
  window.dispatchEvent(new Event(EVT));
}

function useStored(key) {
  const [value, setValue] = useState({});
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const sync = () => setValue(read(key));
    sync();
    setReady(true);
    window.addEventListener(EVT, sync);
    window.addEventListener('storage', sync);
    return () => { window.removeEventListener(EVT, sync); window.removeEventListener('storage', sync); };
  }, [key]);
  return [value, ready];
}

export function useProgress() {
  const [progress, ready] = useStored(PROGRESS_KEY);
  const setLesson = useCallback((id, patch) => {
    const all = read(PROGRESS_KEY);
    all[id] = { ...(all[id] || { status: 'not_started' }), ...patch, updatedAt: new Date().toISOString() };
    write(PROGRESS_KEY, all);
  }, []);
  const reset = useCallback(() => write(PROGRESS_KEY, {}), []);
  return { progress, ready, setLesson, reset };
}

export function useEthics() {
  const [state, ready] = useStored(ETHICS_KEY);
  const update = useCallback((patch) => write(ETHICS_KEY, { ...read(ETHICS_KEY), ...patch }), []);
  const reset = useCallback(() => write(ETHICS_KEY, {}), []);
  // 与文档一致：测验通过 且 已勾选授权声明，才算解锁
  const unlocked = !!(state.consentSignedAt && state.passedAt);
  return { state, ready, unlocked, update, reset };
}
