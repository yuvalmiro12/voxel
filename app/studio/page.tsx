import { Header } from '@/components/layout/Header';
import { StudioContainer } from '@/components/studio/StudioContainer';

export default function StudioPage() {
  return (
    <>
      <Header />
      <main className="min-h-screen pt-16" style={{ backgroundColor: 'var(--bg-primary)' }}>
        <StudioContainer />
      </main>
    </>
  );
}
