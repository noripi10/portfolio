import { PolicyPage } from '@/components/policy/PolicyPage';
import { getPolicyApps } from '@/constants/development/policies';

export async function generateStaticParams(): Promise<{ app: string }[]> {
  return getPolicyApps('privacy').map((app) => ({ app }));
}

export default function PrivacyPolicyPage() {
  return <PolicyPage kind='privacy' />;
}
