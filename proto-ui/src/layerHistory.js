/*
 * Entrées d'historique des fenêtres de useLayer.
 * history.back() est asynchrone : appelé juste avant un pushState (une fenêtre qui en
 * remplace une autre), il emporte la nouvelle entrée et la fermeture suivante quitte
 * l'application. La fermeture est donc différée : une fenêtre ouverte dans la foulée
 * réutilise l'entrée, et les entrées restantes sont retirées en un seul go().
 */
export default function createLayerHistory(history, schedule = queueMicrotask) {
    let orphans = 0;
    let popsToIgnore = 0;

    const flush = () => {
        if (!orphans) return;
        popsToIgnore += 1;
        history.go(-orphans);
        orphans = 0;
    };

    return {
        open(state, url) {
            if (orphans) {
                orphans -= 1;
                history.replaceState(state, '', url);
            } else history.pushState(state, '', url);
        },
        close() {
            orphans += 1;
            schedule(flush);
        },
        /** Vrai si ce popstate vient d'une de nos fermetures. */
        consumePop() {
            if (!popsToIgnore) return false;
            popsToIgnore -= 1;
            return true;
        },
    };
}
