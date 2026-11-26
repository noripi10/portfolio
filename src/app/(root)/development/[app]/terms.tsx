import { PolicyPage } from '@/components/policy/PolicyPage';
import { getPolicyApps } from '@/constants/development/policies';

export async function generateStaticParams(): Promise<{ app: string }[]> {
  return getPolicyApps('terms').map((app) => ({ app }));
}

export default function TermsPage() {
  return <PolicyPage kind='terms' />;
}
