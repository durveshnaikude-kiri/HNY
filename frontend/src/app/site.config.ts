export interface Blessing {
  name: string;
  text: string;
}

export interface SiteConfig {
  /** Name shown in the headline, e.g. "My Love". */
  name: string;
  /** Sign-off shown at the end of the letter. */
  signature: string;
  /** Five blessings that move the clock toward midnight. */
  blessings: Blessing[];
  /** Body of the letter (the signature is added below it). */
  letter: string;
}

export const SITE_CONFIG: SiteConfig = {
  name: 'My Love',
  signature: '— Your husband',
  blessings: [
    { name: 'Health', text: 'May you stay healthy, rested and full of energy.' },
    { name: 'Adventure', text: 'May we find new roads and unforgettable trips.' },
    { name: 'Love', text: 'May your heart always feel at home.' },
    { name: 'Success', text: 'May every quiet effort bloom this year.' },
    { name: 'Joy', text: 'May small things make you laugh every day.' },
  ],
  letter:
    'My Love, thank you for every ordinary day you made special. This year I promise more time, more laughter and more chai together.',
};
