export const FEATURE_FLAGS = {
  donations: {
    enabled: true,
    labelKey: 'support.title',
  },
  sponsorship: {
    enabled: true,
    labelKey: 'about.sponsorshipTitle',
  },
  ads: {
    enabled: false,
  },
  supporter: {
    enabled: false,
  },
} as const;
