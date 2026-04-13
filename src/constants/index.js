export const PALETTES = [
  { name: 'Gold',    accent: '#c9a84c', accentBg: '#221b08' },
  { name: 'Jade',    accent: '#3dab7a', accentBg: '#0c1e14' },
  { name: 'Coral',   accent: '#d9604a', accentBg: '#28120e' },
  { name: 'Slate',   accent: '#6e8ecb', accentBg: '#101824' },
  { name: 'Violet',  accent: '#9a74d4', accentBg: '#18112a' },
  { name: 'Glacier', accent: '#5bbccc', accentBg: '#0c1e22' },
];

export const TABS = [
  { id: 'brief',    label: 'INTEL BRIEF' },
  { id: 'pain',     label: 'PAIN POINTS' },
  { id: 'proposal', label: 'PROPOSAL'    },
  { id: 'compete',  label: 'BATTLE CARD' },
  { id: 'sequence', label: 'EMAILS'      },
];

export const TIERS = {
  FREE:   { label: 'FREE',   max: 5,   color: '#5a5d70' },
  PRO:    { label: 'PRO',    max: 50,  color: '#3dab7a' },
  AGENCY: { label: 'AGENCY', max: 9999, color: '#c9a84c' },
};

export const SEVERITY_COLORS = {
  High:   { text: '#d9503a', bg: '#28100c' },
  Medium: { text: '#c9a84c', bg: '#221b08' },
  Low:    { text: '#3d9e72', bg: '#0c1c12' },
};

export const DEMO_VALUES = {
  seller:    'NexPath Analytics',
  product:   'Real-time B2B revenue intelligence platform',
  prospect:  'Meridian Logistics',
  industry:  'Third-party logistics',
  challenge: 'Losing contracts because they can\'t quantify ROI for clients',
};

export const EMPTY_FORM = {
  seller: '', product: '', prospect: '', industry: '', challenge: '',
};
