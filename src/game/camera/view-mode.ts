// CITY-AVATAR-R010.2 — Camera view modes

/** Camera view mode: first-person or third-person. */
export const ViewMode = {
  FirstPerson: 'first-person',
  ThirdPerson: 'third-person',
} as const;
export type ViewMode = (typeof ViewMode)[keyof typeof ViewMode];
