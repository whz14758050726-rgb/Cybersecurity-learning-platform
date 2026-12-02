import { useCallback, useEffect, useState } from 'react';
import lessons from '@site/src/data/lessons.json';

// 本期用 localStorage 占位；以后换成 Supabase（profiles / progress 表）时只需改这个文件。
export const PROGRESS_KEY = 'xiaodi.progress.v1'; // { [lessonId]: { status, videoConfirmedAt, updatedAt } }
const SEGMENTS_KEY = 'xiaodi.segments.v1';
const segmentCounts = new Map(lessons.map(({ id, segmentCount }) => [id, segmentCount || 0]));

export const ETHICS_KEY = 'xiaodi.ethics.v1'; // { consentSignedAt, passedAt }
const EVT = 'xiaodi-storage';

function read(key) {
  if (typeof window === 'undefined') return {};
  try { return JSON.parse(window.localStorage.getItem(key) || '{}') || {}; } catch { return {}; }
}
function write(key, value, otherEntries = {}) {
  for (const [entryKey, entryValue] of Object.entries({ [key]: value, ...otherEntries })) {
    window.localStorage.setItem(entryKey, JSON.stringify(entryValue));
  }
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

function updateLesson(all, id, patch) {
  all[id] = { ...(all[id] || { status: 'not_started' }), ...patch, updatedAt: new Date().toISOString() };
}

function allChecked(count) {
  return Object.fromEntries(Array.from({ length: count }, (_, index) => [index, true]));
}

export function useProgress() {
  const [progress, ready] = useStored(PROGRESS_KEY);
  const setLesson = useCallback((id, patch) => {
    const all = read(PROGRESS_KEY);
    updateLesson(all, id, patch);
    const count = segmentCounts.get(id);
    if (count && (patch.status === 'done' || patch.status === 'not_started')) {
      const segments = read(SEGMENTS_KEY);
      segments[id] = patch.status === 'done' ? allChecked(count) : {};
      write(SEGMENTS_KEY, segments, { [PROGRESS_KEY]: all });
    } else {
      write(PROGRESS_KEY, all);
    }
  }, []);
  const reset = useCallback(() => write(SEGMENTS_KEY, {}, { [PROGRESS_KEY]: {} }), []);
  return { progress, ready, setLesson, reset };
}

function lessonSegments(segments, progress, id, count) {
  // A saved completion from before segment tracking counts as all watched.
  return segments[id] ?? (progress[id]?.status === 'done' ? allChecked(count) : {});
}

export function useSegments(id, count) {
  const [segments] = useStored(SEGMENTS_KEY);
  const [progress] = useStored(PROGRESS_KEY);
  const checked = lessonSegments(segments, progress, id, count);
  const setSegment = useCallback((index, watched) => {
    const all = read(SEGMENTS_KEY);
    const progress = read(PROGRESS_KEY);
    const current = lessonSegments(all, progress, id, count);
    if (watched) current[index] = true;
    else delete current[index];
    all[id] = current;

    const complete = Array.from({ length: count }, (_, i) => current[i] === true).every(Boolean);
    const wasDone = progress[id]?.status === 'done';
    if (complete !== wasDone) {
      updateLesson(progress, id, {
        status: complete ? 'done' : 'not_started',
        videoConfirmedAt: complete ? new Date().toISOString() : null,
      });
      write(SEGMENTS_KEY, all, { [PROGRESS_KEY]: progress });
    } else {
      write(SEGMENTS_KEY, all);
    }
  }, [id, count]);
  return { checked, setSegment };
}

export function useEthics() {
  const [state, ready] = useStored(ETHICS_KEY);
  const update = useCallback((patch) => write(ETHICS_KEY, { ...read(ETHICS_KEY), ...patch }), []);
  const reset = useCallback(() => write(ETHICS_KEY, {}), []);
  const unlocked = !!(state.consentSignedAt && state.passedAt);
  return { state, ready, unlocked, update, reset };
}
