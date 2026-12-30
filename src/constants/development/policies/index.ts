import { policies } from '../catalog';

export type PolicyKind = 'privacy' | 'terms';

export const POLICY_LABELS: Record<PolicyKind, string> = {
  privacy: 'プライバシーポリシー',
  terms: '利用規約',
};

export const APP_POLICIES = policies;

export const getPolicy = (app: string | undefined, kind: PolicyKind) => {
  const policy = app ? APP_POLICIES[app] : undefined;
  const body = policy?.[kind];

  return policy && body ? { ...policy, body } : undefined;
};

export const getPolicyApps = (kind: PolicyKind) => Object.keys(APP_POLICIES).filter((app) => APP_POLICIES[app][kind]);
