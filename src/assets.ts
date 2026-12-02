/**
 * this file is only for rendering on server
 *
 * Builds the <link>/<script> tags for the client bundle from Vite's client
 * build manifest (`build/client/.vite/manifest.json`).
 */
import type { Manifest } from 'vite';

/** client entry, relative to the project root */
export const CLIENT_ENTRY = 'src/client.tsx';

export interface AssetTags {
  /** stylesheet and modulepreload links, rendered in <head> */
  head: string;
  /** client entry script, rendered at the end of <body> */
  body: string;
}

function collectChunk(
  manifest: Manifest,
  key: string,
  seen: Set<string>,
  scripts: Set<string>,
  styles: Set<string>
) {
  const chunk = manifest[key];
  if (!chunk || seen.has(key)) {
    return;
  }
  seen.add(key);
  scripts.add(chunk.file);
  chunk.css?.forEach((file) => styles.add(file));
  chunk.imports?.forEach((imported) =>
    collectChunk(manifest, imported, seen, scripts, styles)
  );
}

/**
 * @param manifest client build manifest, or undefined in development (Vite
 * serves the source modules directly)
 * @param moduleIds source module ids of code-split route components rendered
 * for this request, so their chunks are preloaded instead of fetched after the
 * entry runs
 */
export function getAssetTags(
  manifest: Manifest | undefined,
  moduleIds: string[] = []
): AssetTags {
  if (!manifest) {
    return {
      head: '',
      body: `<script type="module" src="/${CLIENT_ENTRY}"></script>`,
    };
  }

  const entry = manifest[CLIENT_ENTRY];
  if (!entry) {
    throw new Error(`${CLIENT_ENTRY} is missing from the client manifest`);
  }

  const seen = new Set<string>();
  const scripts = new Set<string>();
  const styles = new Set<string>();
  [CLIENT_ENTRY, ...moduleIds].forEach((key) =>
    collectChunk(manifest, key, seen, scripts, styles)
  );
  scripts.delete(entry.file);

  const head = [
    ...[...styles].map((file) => `<link rel="stylesheet" href="/${file}">`),
    ...[...scripts].map(
      (file) => `<link rel="modulepreload" crossorigin href="/${file}">`
    ),
  ].join('\n');

  return {
    head,
    body: `<script type="module" crossorigin src="/${entry.file}"></script>`,
  };
}
