// Licencia propietaria y paquete privado: la declaración tiene que quedar igual en
// package.json, package-lock.json, LICENSE, README y CHANGELOG.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const leer = (ruta) => readFileSync(join(raiz, ruta), 'utf8');

// Copia literal del bloque de la Tarea 1 del plan demo-l1a, con un único salto final.
const TEXTO_ESPERADO = [
    'Copyright (c) 2026 Ilustre Municipalidad de Graneros. Todos los derechos reservados.',
    '',
    'Este software es propietario. No se concede a terceros licencia ni permiso de uso, copia, modificación, distribución ni sublicencia, salvo autorización previa y escrita del titular.',
    '',
    'Los componentes de terceros, incluido `ffmpeg-static` (GPL-3.0-or-later), conservan sus propias licencias.',
    '',
].join('\n');

test('package.json declara licencia UNLICENSED, paquete privado y LICENSE publicado', () => {
    const pkg = JSON.parse(leer('package.json'));
    assert.equal(pkg.license, 'UNLICENSED');
    assert.equal(pkg.private, true);
    assert.ok(pkg.files.includes('LICENSE'), 'files debe incluir LICENSE');
});

test('package-lock.json coincide con package.json en versión y licencia', () => {
    const pkg = JSON.parse(leer('package.json'));
    const lock = JSON.parse(leer('package-lock.json'));
    assert.equal(lock.version, pkg.version);
    assert.equal(lock.packages[''].version, pkg.version);
    assert.equal(lock.packages[''].license, 'UNLICENSED');
});

test('LICENSE tiene el texto propietario exacto', () => {
    assert.equal(leer('LICENSE'), TEXTO_ESPERADO);
});

test('no queda el documento de licencia pendiente', () => {
    assert.equal(existsSync(join(raiz, 'docs', 'LICENCIA-PENDIENTE.md')), false);
});

test('README termina con la declaración propietaria y enlaza LICENSE', () => {
    const readme = leer('README.md');
    assert.doesNotMatch(readme, /LICENCIA-PENDIENTE|no declara licencia|Sin definir todavía/);
    assert.ok(readme.endsWith('## Licencia\n\nSoftware propietario de la Ilustre Municipalidad de Graneros. Ver [LICENSE](LICENSE). Los modelos de voz y las dependencias de terceros conservan su licencia de origen.\n'));
});

test('CHANGELOG tiene 1.19.0 entre [Sin publicar] y 1.18.2', () => {
    const cambios = leer('CHANGELOG.md');
    const encabezado = (texto) => {
        const m = cambios.match(new RegExp(`^${texto}`, 'm'));
        return m ? m.index : -1;
    };
    const sinPublicar = encabezado('## \\[Sin publicar\\]');
    const nueva = encabezado('## 1\\.19\\.0 — ');
    const anterior = encabezado('## 1\\.18\\.2 — ');
    assert.ok(sinPublicar >= 0 && nueva > sinPublicar && anterior > nueva,
        `orden incorrecto: sinPublicar=${sinPublicar} nueva=${nueva} anterior=${anterior}`);
});
