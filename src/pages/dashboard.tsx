import Layout from '@theme/Layout';

import DashboardPanel from '@site/src/components/DashboardPanel';

declare module '@theme/Layout' {
  interface Props {
    readonly title?: string;
    readonly noFooter?: boolean;
  }
}

export default function DashboardPage() {
  return (
    <Layout title="Dashboard" noFooter>
      <DashboardPanel />
    </Layout>
  );
}
