import assert from 'node:assert/strict';
import test from 'node:test';

import {
    DOCUMENTARY_GENRE_ID, collectionOf, documentaryResults, enRouteBadge, filterAndSortMovies, inCollection,
    isDocumentary, libraryPlacement, normalizeSearchText, sameShelf, searchLibrary, searchScore, tmdbSearchEntries,
} from './library.js';

const film = (title, director = '', extra = {}) => ({
    title, director, genre: [], supports: [], status: 'À regarder', cast: [], ...extra,
});

const NOLAN = [
    film('Inception', 'Christopher Nolan'),
    film('Interstellar', 'Christopher Nolan'),
    film('Oppenheimer', 'Christopher Nolan'),
    film('Dunkerque', 'Christopher Nolan'),
    film('Tenet', 'Christopher Nolan'),
    film('Memento', 'Christopher Nolan'),
    film('Le Fabuleux Destin d’Amélie Poulain', 'Jean-Pierre Jeunet'),
    film('Intouchables', 'Olivier Nakache'),
];

test('accents, case and punctuation are ignored', () => {
    assert.equal(normalizeSearchText('  Amélie — Œuvre!'), 'amelie oeuvre');
    assert.deepEqual(searchLibrary(NOLAN, 'amelie').map((m) => m.title), ['Le Fabuleux Destin d’Amélie Poulain']);
});

test('one typo in a long title still finds it', () => {
    assert.deepEqual(searchLibrary(NOLAN, 'inteqstellar').map((m) => m.title), ['Interstellar']);
    assert.deepEqual(searchLibrary(NOLAN, 'opennheimer').map((m) => m.title), ['Oppenheimer']);
});

test('a director name returns all their films, not five', () => {
    assert.equal(searchLibrary(NOLAN, 'nolan').length, 6);
    assert.equal(searchLibrary(NOLAN, 'nolam').length, 6);
});

test('half-typed words match, short words need no typo', () => {
    assert.deepEqual(searchLibrary(NOLAN, 'interst').map((m) => m.title), ['Interstellar']);
    assert.equal(searchScore(film('Tenet'), 'xyz'), null);
});

test('exact title matches come before typo matches', () => {
    const titles = searchLibrary([film('Dune'), film('Dunkerque'), film('June')], 'dune').map((m) => m.title);
    assert.deepEqual(titles, ['Dune']);
    assert.deepEqual(searchLibrary([film('June')], 'dune').map((m) => m.title), ['June']);
});

test('the library grid uses the same tolerant search', () => {
    const sort = { key: 'title', direction: 'asc' };
    const result = filterAndSortMovies(NOLAN, { query: 'inteqstellar', genre: '', director: '', status: '', support: '' }, sort);
    assert.deepEqual(result.map((m) => m.title), ['Interstellar']);
});

test('the placeholder actor name is not searchable', () => {
    assert.equal(searchScore(film('Tenet', '', {cast: ['Acteur principal']}), 'acteur'), null);
});

test('a fiche has a shareable path, and the path leads back to it', async () => {
    const { mediaPath, parseMediaPath } = await import('./library.js');
    assert.equal(mediaPath({id: 'abc 1', type: 'Film'}), '/film/abc%201');
    assert.equal(mediaPath({id: 's1', type: 'Série'}), '/serie/s1');
    assert.equal(mediaPath(null), undefined);
    assert.deepEqual(parseMediaPath('/film/abc%201'), {kind: 'film', id: 'abc 1'});
    assert.deepEqual(parseMediaPath('/serie/s1/'), {kind: 'serie', id: 's1'});
    assert.equal(parseMediaPath('/'), null);
    assert.equal(parseMediaPath('/reset-password'), null);
    assert.equal(parseMediaPath('/film/%E0%A4%A'), null);
});

const NOW = new Date(2026, 10, 26);

test('placement: ready or untracked media stay in the grid', () => {
    const states = { a: { state: 'available', ready: true }, b: { state: 'downloading', ready: false } };
    assert.equal(libraryPlacement('a', states), 'grid');
    assert.equal(libraryPlacement('z', states), 'grid');
    assert.equal(libraryPlacement('b', states), 'enRoute');
});

test('badge: requested films use the release date', () => {
    const req = { state: 'requested' };
    assert.deepEqual(enRouteBadge('2027-03-12', req, NOW), { label: 'Sort le 12/03', tone: 'upcoming' });
    assert.deepEqual(enRouteBadge('2026-11-26', req, NOW), { label: 'Au cinéma', tone: 'cinema' });
    assert.deepEqual(enRouteBadge('2026-08-01', req, NOW), { label: 'Au cinéma', tone: 'cinema' });
    assert.deepEqual(enRouteBadge('2026-07-01', req, NOW), { label: 'Demandé', tone: 'requested' });
    assert.deepEqual(enRouteBadge(null, req, NOW), { label: 'Demandé', tone: 'requested' });
});

test('badge: live download states', () => {
    assert.equal(enRouteBadge(null, { state: 'downloading', progress_percent: 42 }, NOW).label, 'Téléchargement 42 %');
    assert.equal(enRouteBadge(null, { state: 'downloading', progress_percent: null }, NOW).label, 'Téléchargement');
    assert.equal(enRouteBadge(null, { state: 'searching' }, NOW).label, 'Recherche');
    assert.equal(enRouteBadge(null, { state: 'error' }, NOW).label, 'Erreur');
    assert.equal(enRouteBadge(null, { state: 'imported' }, NOW).label, 'Bientôt prêt');
});

const doc = { id: 'd', type: 'Film', genre: ['Documentaire'], tmdbId: 7, title: 'D' };
const docSerie = { id: 's', type: 'Série', categories: ['documentaire'] };
const fiction = { id: 'f', type: 'Film', genre: ['Drame'] };

test('a documentary is recognised from its genres, even typed by hand', () => {
    assert.equal(isDocumentary({ type: 'Film' }), false);
    assert.equal(isDocumentary(docSerie), true);
    assert.deepEqual([doc, docSerie, fiction].map(collectionOf), ['Documentaires', 'Documentaires', 'Films']);
});

test('documentaries leave Films and Séries and can be split by format', () => {
    assert.equal(inCollection(doc, 'Films'), false);
    assert.equal(inCollection(docSerie, 'Séries'), false);
    assert.equal(inCollection(fiction, 'Films'), true);
    assert.equal(inCollection(doc, 'Documentaires'), true);
    assert.equal(inCollection(doc, 'Documentaires', 'single'), true);
    assert.equal(inCollection(docSerie, 'Documentaires', 'single'), false);
    assert.equal(inCollection(docSerie, 'Documentaires', 'series'), true);
});

test('fiche links only count titles from the same shelf', () => {
    assert.equal(sameShelf(doc, fiction), false);
    assert.equal(sameShelf(doc, docSerie), false);
    assert.equal(sameShelf(doc, { ...doc, id: 'd2' }), true);
});

test('TMDB results can be limited to documentaries', () => {
    assert.equal(DOCUMENTARY_GENRE_ID, 99);
    assert.deepEqual(documentaryResults([{ genre_ids: [99] }, { genre_ids: [18] }, {}]), [{ genre_ids: [99] }]);
});

test('an owned film found through TMDB is shown as owned', () => {
    const entries = tmdbSearchEntries([{ tmdb_id: 7 }, { tmdb_id: 8 }, { tmdb_id: 9 }], new Set([9]), [doc]);
    assert.deepEqual(entries.map((entry) => entry.source), ['library', 'tmdb']);
    assert.equal(entries[0].media, doc);
});
