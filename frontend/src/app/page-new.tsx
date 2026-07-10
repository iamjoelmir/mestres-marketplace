import { Suspense } from 'react';
import HomePageContent from './HomePageContent';
import Loading from '@/components/Loading';

export default function HomePage() {
  return (
    <Suspense fallback={<Loading />}>
      <HomePageContent />
    </Suspense>
  );
}
