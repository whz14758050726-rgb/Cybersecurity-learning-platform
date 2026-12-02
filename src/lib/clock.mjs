/** Parse `mm:ss` or `h:mm:ss` into seconds. Returns null when the text is not a clock. */
export function parseClock(value) {
  const parts = String(value ?? '').trim().split(':');
  if (parts.length < 2 || parts.length > 3) return null;
  if (parts.some((p) => !/^\d+$/.test(p))) return null;
  const nums = parts.map(Number);
  if (nums.length === 3) return nums[0] * 3600 + nums[1] * 60 + nums[2];
  return nums[0] * 60 + nums[1];
}

/** Keep existing query params (including `p`) and set `t` to the start second. */
export function videoUrlAt(videoUrl, seconds) {
  const url = new URL(videoUrl);
  url.searchParams.set('t', String(seconds));
  return url.toString();
}
