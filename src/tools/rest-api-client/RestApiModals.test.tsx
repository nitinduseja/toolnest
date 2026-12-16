import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { CollectionsList } from './CollectionsList';
import { EnvironmentModal } from './EnvironmentModal';
import { ImportModal } from './ImportModal';
import type { ApiRequest, Environment } from './types';

function makeRequest(overrides: Partial<ApiRequest> = {}): ApiRequest {
  return {
    id: 'req-1',
    name: 'List Users',
    collectionName: 'Core API',
    method: 'GET',
    url: 'https://api.example.com/users',
    params: [],
    headers: [],
    auth: { type: 'none' },
    bodyType: 'none',
    bodyContent: '',
    formParams: [],
    ...overrides,
  };
}

describe('CollectionsList', () => {
  const baseCurrent = makeRequest({ id: 'cur', name: '', url: 'https://api.example.com/posts' });
  const sampleCollections = [
    makeRequest({ id: 'r1', name: 'List Users', collectionName: 'Core API', method: 'GET' }),
    makeRequest({
      id: 'r2',
      name: 'Create Order',
      collectionName: 'Billing',
      method: 'POST',
      url: 'https://api.example.com/orders',
    }),
  ];

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('saves current request and triggers folder/request actions', () => {
    const callbacks = {
      onSelectRequest: vi.fn(),
      onSaveToCollection: vi.fn(),
      onDeleteRequest: vi.fn(),
      onDeleteCollection: vi.fn(),
      onRenameCollection: vi.fn(),
      onDuplicateRequest: vi.fn(),
      onRunCollection: vi.fn(),
      onExportCollection: vi.fn(),
      onExportAll: vi.fn(),
    };
    vi.spyOn(window, 'prompt').mockReturnValue('Renamed Core');
    vi.spyOn(window, 'confirm').mockReturnValue(true);

    render(
      <CollectionsList
        collections={sampleCollections}
        currentRequest={baseCurrent}
        {...callbacks}
      />
    );

    fireEvent.change(screen.getByPlaceholderText('Collection / Folder name'), {
      target: { value: '  Custom Folder  ' },
    });
    fireEvent.change(screen.getByPlaceholderText(/Request name/i), {
      target: { value: '  Get Posts  ' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(callbacks.onSaveToCollection).toHaveBeenCalledWith('Custom Folder', 'Get Posts');

    fireEvent.click(screen.getByTitle('Export all collections as Postman JSON'));
    expect(callbacks.onExportAll).toHaveBeenCalled();

    fireEvent.click(screen.getAllByTitle('Run Collection (Automated sequence)')[0]);
    expect(callbacks.onRunCollection).toHaveBeenCalledWith('Core API', [sampleCollections[0]]);

    fireEvent.click(screen.getAllByTitle('Export collection as Postman v2.1 JSON')[0]);
    expect(callbacks.onExportCollection).toHaveBeenCalledWith('Core API', [sampleCollections[0]]);

    fireEvent.click(screen.getAllByTitle('Rename collection')[0]);
    expect(callbacks.onRenameCollection).toHaveBeenCalledWith('Core API', 'Renamed Core');

    fireEvent.click(screen.getAllByTitle('Delete collection')[0]);
    expect(callbacks.onDeleteCollection).toHaveBeenCalledWith('Core API');

    fireEvent.click(screen.getByText('List Users'));
    expect(callbacks.onSelectRequest).toHaveBeenCalledWith(sampleCollections[0]);

    fireEvent.click(screen.getAllByTitle('Duplicate request')[0]);
    expect(callbacks.onDuplicateRequest).toHaveBeenCalledWith(sampleCollections[0]);

    fireEvent.click(screen.getAllByTitle('Delete request')[0]);
    expect(callbacks.onDeleteRequest).toHaveBeenCalledWith('r1');
  });

  it('filters requests by search term, collapses folders, and renders empty state', () => {
    const noop = vi.fn();
    const { rerender } = render(
      <CollectionsList
        collections={sampleCollections}
        currentRequest={baseCurrent}
        onSelectRequest={noop}
        onSaveToCollection={noop}
        onDeleteRequest={noop}
        onDeleteCollection={noop}
        onRenameCollection={noop}
        onDuplicateRequest={noop}
        onRunCollection={noop}
        onExportCollection={noop}
        onExportAll={noop}
      />
    );

    // Collapse Core API folder
    fireEvent.click(screen.getByText('Core API'));
    expect(screen.queryByText('List Users')).not.toBeInTheDocument();

    const searchInput = screen.getByPlaceholderText(/Search collections/i);
    fireEvent.change(searchInput, { target: { value: 'orders' } });
    expect(screen.getByText('Create Order')).toBeInTheDocument();
    expect(screen.queryByText('Core API')).not.toBeInTheDocument();

    fireEvent.change(searchInput, { target: { value: 'nomatch' } });
    expect(screen.getByText('No matching requests found.')).toBeInTheDocument();

    rerender(
      <CollectionsList
        collections={[]}
        currentRequest={baseCurrent}
        onSelectRequest={noop}
        onSaveToCollection={noop}
        onDeleteRequest={noop}
        onDeleteCollection={noop}
        onRenameCollection={noop}
        onDuplicateRequest={noop}
        onRunCollection={noop}
        onExportCollection={noop}
        onExportAll={noop}
      />
    );
    fireEvent.change(screen.getByPlaceholderText(/Search collections/i), {
      target: { value: '' },
    });
    expect(screen.getByText('No saved collections yet.')).toBeInTheDocument();
  });
});

describe('EnvironmentModal', () => {
  const initialEnvs: Environment[] = [
    {
      id: 'env-1',
      name: 'Production',
      variables: [{ id: 'v-1', key: 'token', value: 'abc', enabled: true }],
    },
    {
      id: 'env-2',
      name: 'Staging',
      variables: [],
    },
  ];

  it('renders null when closed and supports full environment & variable editing when open', () => {
    const onClose = vi.fn();
    const onSaveEnvironments = vi.fn();

    const { rerender, container } = render(
      <EnvironmentModal
        isOpen={false}
        environments={initialEnvs}
        onClose={onClose}
        onSaveEnvironments={onSaveEnvironments}
      />
    );
    expect(container.firstChild).toBeNull();

    rerender(
      <EnvironmentModal
        isOpen
        environments={initialEnvs}
        onClose={onClose}
        onSaveEnvironments={onSaveEnvironments}
      />
    );

    // Switch to Staging, edit name, add variable, edit variable, toggle, delete
    fireEvent.click(screen.getByText('Staging'));
    const envNameInput = screen.getByDisplayValue('Staging');
    fireEvent.change(envNameInput, { target: { value: 'QA' } });
    expect(onSaveEnvironments).toHaveBeenLastCalledWith(
      expect.arrayContaining([expect.objectContaining({ id: 'env-2', name: 'QA' })])
    );

    fireEvent.click(screen.getByRole('button', { name: /Add Variable/i }));
    const keyInputs = screen.getAllByPlaceholderText('Variable Name');
    const valInputs = screen.getAllByPlaceholderText('Value');
    fireEvent.change(keyInputs[0], { target: { value: 'apiKey' } });
    fireEvent.change(valInputs[0], { target: { value: 'secret' } });
    fireEvent.click(screen.getAllByRole('checkbox')[0]);

    // Add a new environment and delete one
    const allButtons = screen.getAllByRole('button');
    fireEvent.click(allButtons[1]); // '+' button in sidebar
    expect(screen.getByText('Environment 3')).toBeInTheDocument();

    // Close modal
    fireEvent.click(allButtons[0]); // 'X' close button
    expect(onClose).toHaveBeenCalled();
  });
});

describe('ImportModal', () => {
  it('handles closed state, cURL single import, Postman collection import, and invalid input', () => {
    const onClose = vi.fn();
    const onImportSingle = vi.fn();
    const onImportCollection = vi.fn();

    const { rerender, container } = render(
      <ImportModal
        isOpen={false}
        onClose={onClose}
        onImportSingle={onImportSingle}
        onImportCollection={onImportCollection}
      />
    );
    expect(container.firstChild).toBeNull();

    rerender(
      <ImportModal
        isOpen
        onClose={onClose}
        onImportSingle={onImportSingle}
        onImportCollection={onImportCollection}
      />
    );

    const parseBtn = screen.getByRole('button', { name: /Parse & Import/i });
    expect(parseBtn).toBeDisabled();

    const textarea = screen.getByRole('textbox');
    fireEvent.change(textarea, { target: { value: 'not valid import content' } });
    fireEvent.click(parseBtn);
    expect(
      screen.getByText(
        'Could not detect a valid URL, Postman Collection, or OpenAPI specification.'
      )
    ).toBeInTheDocument();

    fireEvent.change(textarea, {
      target: { value: 'curl -X POST https://api.example.com/items -d \'{"a":1}\'' },
    });
    fireEvent.click(parseBtn);
    expect(onImportSingle).toHaveBeenCalledWith(
      expect.objectContaining({ method: 'POST', url: 'https://api.example.com/items' })
    );
    expect(onClose).toHaveBeenCalled();

    const postmanJson = JSON.stringify({
      info: {
        name: 'Imported',
        schema: 'https://schema.getpostman.com/json/collection/v2.1.0/collection.json',
      },
      item: [{ name: 'Ping', request: { method: 'GET', url: 'https://api.example.com/ping' } }],
    });
    fireEvent.change(textarea, { target: { value: postmanJson } });
    fireEvent.click(parseBtn);
    expect(onImportCollection).toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onClose).toHaveBeenCalled();
  });
});
