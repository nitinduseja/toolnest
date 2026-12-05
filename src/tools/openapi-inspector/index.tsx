import React, { useState, useMemo } from 'react';
import { Layers, FileCode, AlertTriangle, RotateCcw } from 'lucide-react';
import { OpenApiEndpoint, OpenApiPreset } from './types';
import { parseOpenApiSpec, OPENAPI_PRESETS } from './openapiLogic';
import { OpenApiPresetsBar } from './OpenApiPresetsBar';
import { OpenApiEndpointsList } from './OpenApiEndpointsList';
import { OpenApiEndpointDrawer } from './OpenApiEndpointDrawer';

export const OpenApiInspectorTool: React.FC = () => {
  const [specText, setSpecText] = useState<string>(OPENAPI_PRESETS[0].spec);
  const [activePresetId, setActivePresetId] = useState<string | undefined>('petstore');
  const [selectedEndpointId, setSelectedEndpointId] = useState<string | undefined>('GET-/pets');
  const [viewTab, setViewTab] = useState<'inspector' | 'raw'>('inspector');

  const parsedDoc = useMemo(() => parseOpenApiSpec(specText), [specText]);

  const selectedEndpoint = useMemo(() => {
    return parsedDoc.endpoints.find((e) => e.id === selectedEndpointId) || parsedDoc.endpoints[0];
  }, [parsedDoc, selectedEndpointId]);

  const handleSelectPreset = (preset: OpenApiPreset) => {
    setActivePresetId(preset.id);
    setSpecText(preset.spec);
    const doc = parseOpenApiSpec(preset.spec);
    if (doc.endpoints.length > 0) {
      setSelectedEndpointId(doc.endpoints[0].id);
    }
  };

  const handleSelectEndpoint = (ep: OpenApiEndpoint) => {
    setSelectedEndpointId(ep.id);
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-12">
      {/* Banner */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-outline-variant/60 bg-surface-container-low p-4 sm:flex-row sm:items-center sm:p-5">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-primary/10 p-2.5 text-primary">
            <Layers className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-on-surface">
              OpenAPI / Swagger Spec Inspector
            </h2>
            <p className="mt-0.5 text-xs text-outline">
              Inspect OpenAPI 3.0 & Swagger endpoints, browse parameters, and generate mock
              payloads.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Tab View Toggle */}
          <div className="flex gap-1 rounded-xl border border-outline-variant/60 bg-surface-container p-1">
            <button
              type="button"
              onClick={() => setViewTab('inspector')}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                viewTab === 'inspector'
                  ? 'bg-primary text-white shadow-xs'
                  : 'text-outline hover:text-on-surface'
              }`}
            >
              Endpoints ({parsedDoc.endpoints.length})
            </button>
            <button
              type="button"
              onClick={() => setViewTab('raw')}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                viewTab === 'raw'
                  ? 'bg-primary text-white shadow-xs'
                  : 'text-outline hover:text-on-surface'
              }`}
            >
              <FileCode className="h-3.5 w-3.5" />
              <span>Spec YAML</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => handleSelectPreset(OPENAPI_PRESETS[0])}
            className="rounded-xl border border-outline-variant p-2 text-xs text-outline transition-colors hover:bg-surface-container hover:text-on-surface"
            title="Reset to default preset"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Presets Bar */}
      <OpenApiPresetsBar onSelectPreset={handleSelectPreset} activeId={activePresetId} />

      {/* Syntax Error Warning Banner */}
      {parsedDoc.error && (
        <div className="flex items-center gap-3 rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-xs text-red-500">
          <AlertTriangle className="h-5 w-5 shrink-0" />
          <div>
            <strong className="font-bold">Invalid Spec Syntax: </strong>
            <span>{parsedDoc.error}</span>
          </div>
        </div>
      )}

      {/* View: Raw Spec Textarea */}
      {viewTab === 'raw' && (
        <div className="space-y-3 rounded-2xl border border-outline-variant/60 bg-surface-container-low p-4 sm:p-5">
          <label
            htmlFor="raw-openapi-spec"
            className="text-xs font-bold tracking-wider text-on-surface uppercase"
          >
            Raw OpenAPI 3.0 Spec (YAML or JSON)
          </label>
          <textarea
            id="raw-openapi-spec"
            rows={16}
            value={specText}
            onChange={(e) => {
              setActivePresetId(undefined);
              setSpecText(e.target.value);
            }}
            placeholder="Paste your OpenAPI YAML or JSON specification here..."
            className="w-full resize-y rounded-xl border border-outline-variant/60 bg-surface-container p-4 font-mono text-xs leading-relaxed text-on-surface focus:ring-2 focus:ring-primary/40 focus:outline-hidden"
          />
        </div>
      )}

      {/* View: Endpoints Inspector Split Grid */}
      {viewTab === 'inspector' && (
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          {/* Endpoints List: 5 cols */}
          <div className="lg:col-span-5">
            <OpenApiEndpointsList
              endpoints={parsedDoc.endpoints}
              selectedId={selectedEndpoint?.id}
              onSelect={handleSelectEndpoint}
            />
          </div>

          {/* Endpoint Details Drawer: 7 cols */}
          <div className="lg:col-span-7">
            {selectedEndpoint ? (
              <OpenApiEndpointDrawer endpoint={selectedEndpoint} />
            ) : (
              <div className="rounded-2xl border border-outline-variant/60 bg-surface-container-low p-12 text-center text-xs text-outline">
                No endpoint selected.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default OpenApiInspectorTool;
