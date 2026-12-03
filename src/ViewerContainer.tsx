import { Suspense } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import { clear, suspend } from 'suspend-react';
import { Redirect } from 'wouter';

import FileErrorFallback from './FileErrorFallback';
import Loader from './Loader';
import LocalFileViewer from './LocalFileViewer';
import RemoteFileViewer from './RemoteFileViewer';
import { FileService, useStore } from './stores';
import {
  FETCH_BUFFER_KEY,
  RESOLVE_FILE_URL_KEY,
  resolveFileUrl,
} from './utils';

interface Props {
  fileUrl: string;
}

function ViewerContainer(props: Props) {
  const { fileUrl } = props;

  const opened = useStore((state) => state.opened);
  const openFiles = useStore((state) => state.openFiles);

  const openedFile = opened.find(({ url }) => url === fileUrl);
  const fileToOpen = !openedFile
    ? suspend(resolveFileUrl, [fileUrl, RESOLVE_FILE_URL_KEY])
    : undefined;

  if (fileToOpen) {
    openFiles([fileToOpen]);
  }

  const file = openedFile || fileToOpen;
  if (!file) {
    return <Redirect to="/" />;
  }

  if (file.service === FileService.Local) {
    return <LocalFileViewer file={file} />;
  }

  return (
    <ErrorBoundary
      fallbackRender={(fallbackProps) => (
        <FileErrorFallback file={file} {...fallbackProps} />
      )}
      resetKeys={[fileUrl]}
      onError={() => {
        clear([file.resolvedUrl, FETCH_BUFFER_KEY]); // clear suspend cache
      }}
    >
      <Suspense fallback={<Loader message="Downloading file..." />}>
        <RemoteFileViewer file={file} />
      </Suspense>
    </ErrorBoundary>
  );
}

export default ViewerContainer;
