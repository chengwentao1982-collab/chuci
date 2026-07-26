export const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
export const percent = (value: number, max: number) => `${Math.round((value / max) * 100)}%`;
