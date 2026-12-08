import test from 'node:test';
import assert from 'node:assert/strict';
import createLayerHistory from './layerHistory.js';

// Comme Chromium : pushState/replaceState sont immédiats, back()/go() arrivent plus tard
// et visent l'entrée calculée au moment de l'appel.
function fakeBrowser() {
    const entries = ['page d’avant', 'backstage'];
    let index = 1;
    const pending = [];
    const history = {
        pushState: (state) => { entries.splice(index + 1, Infinity, state.name); index += 1; },
        replaceState: (state) => { entries[index] = state.name; },
        go: (delta) => { const target = index + delta; pending.push(() => { index = target; }); },
        back: () => history.go(-1),
    };
    const microtasks = [];
    const layers = createLayerHistory(history, (task) => microtasks.push(task));
    return {
        layers,
        current: () => entries[index],
        settle() {
            microtasks.splice(0).forEach((task) => task());
            pending.splice(0).forEach((move) => { move(); layers.consumePop(); });
        },
    };
}

test('une fenêtre qui en remplace une autre ne fait pas quitter Backstage à la fermeture', () => {
    const browser = fakeBrowser();
    browser.layers.open({name: 'ajout'});
    browser.settle();

    // Même rendu React : l'ancienne fenêtre se ferme, la nouvelle s'ouvre.
    browser.layers.close();
    browser.layers.open({name: 'demande'});
    browser.settle();
    assert.equal(browser.current(), 'demande');

    browser.layers.close();
    browser.settle();
    assert.equal(browser.current(), 'backstage');
});

test('fermer deux fenêtres d’un coup revient exactement à Backstage', () => {
    const browser = fakeBrowser();
    browser.layers.open({name: 'fiche'});
    browser.layers.open({name: 'notes'});
    browser.layers.close();
    browser.layers.close();
    browser.settle();
    assert.equal(browser.current(), 'backstage');
});

test('le retour provoqué par une fermeture est ignoré, pas celui de l’utilisateur', () => {
    const ignored = [];
    const microtasks = [];
    const layers = createLayerHistory(
        {pushState() {}, replaceState() {}, go() {}}, (task) => microtasks.push(task),
    );
    layers.open({name: 'fiche'});
    layers.close();
    microtasks.splice(0).forEach((task) => task());
    ignored.push(layers.consumePop(), layers.consumePop());
    assert.deepEqual(ignored, [true, false]);
});
