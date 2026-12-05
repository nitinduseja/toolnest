import React, { Suspense } from 'react';
import { useParams } from 'react-router-dom';
import { TOOL_SLUG_MAP } from '@/registry/tool-registry';
import { StandaloneToolLayout } from '@/components/layouts/StandaloneToolLayout';
import { NotFoundPage } from '@/pages/NotFoundPage';

export const ToolRouteWrapper: React.FC = () => {
  const { toolSlug } = useParams<{ toolSlug: string }>();
  const tool = toolSlug ? TOOL_SLUG_MAP.get(toolSlug) : undefined;

  if (!tool) {
    return <NotFoundPage />;
  }

  const Component = tool.component;

  return (
    <StandaloneToolLayout tool={tool}>
      <Suspense
        fallback={
          <div className="flex min-h-[300px] w-full items-center justify-center text-outline">
            <div className="flex flex-col items-center gap-2">
              <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
              <span className="font-mono text-xs">Loading {tool.name}...</span>
            </div>
          </div>
        }
      >
        <Component />
      </Suspense>
    </StandaloneToolLayout>
  );
};
