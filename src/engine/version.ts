/** Converte uma tag "v1.2.3" em versionName; sem tag, usa "0.0.0-<run>". */
export function versionNameFromRef(ref: string | undefined, run: number): string {
  const m = /^(?:refs\/tags\/)?v(\d+\.\d+\.\d+.*)$/.exec(ref ?? '');
  return m ? m[1] : `0.0.0-${run}`;
}
