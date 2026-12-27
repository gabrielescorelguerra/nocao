import { createProfileStore, normalizeName, sanitize, MAX_NAME } from './profile';
import { memoryKV } from './storage';

describe('perfil', () => {
  it('normaliza o nome', () => {
    expect(normalizeName('  Ana   Maria ')).toBe('Ana Maria');
    expect(normalizeName('x'.repeat(50))).toHaveLength(MAX_NAME);
  });
  it('descarta valores inválidos do disco', () => {
    const p = sanitize({ name: 5, avatar: 'zzz', themeMode: 'roxo', since: 'x', entrada: 'voz' as never }, 1);
    expect(p).toEqual({ name: '', avatar: 'distancias', themeMode: 'sistema', since: 1, entrada: 'regua' });
  });
  it('persiste e avisa assinantes', () => {
    const kv = memoryKV();
    const s = createProfileStore(kv);
    let calls = 0;
    s.subscribe(() => calls++);
    s.set({ name: ' Gabi ', themeMode: 'claro', avatar: 'carro' });
    expect(calls).toBe(1);
    const again = createProfileStore(kv).get();
    expect(again).toMatchObject({ name: 'Gabi', themeMode: 'claro', avatar: 'carro' });
  });
});
