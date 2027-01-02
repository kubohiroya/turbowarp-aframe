import {registerBlockEditors} from '@kubohiroya/turbowarp-extension-data-editor';
import type {SourceBinding, SourceEditorOptions} from '@kubohiroya/turbowarp-extension-data-editor/schema';
import {extensionConfig} from './config.js';

import {templateSchemaBundle, decodeTemplateSource, validateTemplateSource} from './editor-schema.js';
export function createSourceEditorOptions(nowMs: () => number = Date.now): readonly SourceEditorOptions[] {
  const context = () => ({consumerId: extensionConfig.id, nowMs: nowMs(), settings: null});
  return [
    {apiVersion: 1, extensionId: extensionConfig.id, editorId: 'template-source', opcodes: ["loadTemplate"].map(opcode => `${extensionConfig.id}_${opcode}`), bindings: [{argument: 'SOURCE', variants: [{variantId: 'template-json', format: 'json', schemaBundle: templateSchemaBundle}], decode: source => {const decoded = decodeTemplateSource(source); return {...decoded, data: decoded.data as ReturnType<SourceBinding['decode']>['data']};}, validateSource: (source, context) => validateTemplateSource(source, context)}], validationContext: context}
  ];
}

/** Registers the editors again for each project. Without them the blocks still run, so a refusal is only logged. */
export function registerSourceEditors(scratch: unknown, nowMs: () => number = Date.now): () => void {
  const runtime = (scratch as {vm?: {runtime?: unknown}} | undefined)?.vm?.runtime;
  try {
    return registerBlockEditors(scratch, runtime, {sourceEditors: () => createSourceEditorOptions(nowMs)})?.dispose ?? (() => {});
  } catch (error) {
    console.error('Block editors were not registered:', error);
    return () => {};
  }
}
