import { lazy, Suspense } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import { clear } from 'suspend-react';
import { Redirect, useSearchParams } from 'wouter';

import Loader from './Loader';
import ResolutionErrorFallback from './ResolutionErrorFallback';
import { RESOLVE_FILE_URL_KEY } from './utils';

const ViewerContainer = lazy(async () => import('./ViewerContainer'));

function ViewPage() {
  const [searchParams] = useSearchParams();
  const fileUrl = searchParams.get('url');

  if (!fileUrl) {
    return <Redirect to="/" />;
  }

  return (
    <ErrorBoundary
      fallbackRender={(props) => (
        <ResolutionErrorFallback fileUrl={fileUrl} {...props} />
      )}
      resetKeys={[fileUrl]}
      onError={() => {
        clear([fileUrl, RESOLVE_FILE_URL_KEY]); // clear suspend cache
      }}
    >
      <Suspense fallback={<Loader message="Loading..." />}>
        <ViewerContainer fileUrl={fileUrl} />
      </Suspense>
    </ErrorBoundary>
  );
}

export default ViewPage;
