import { useMemo, useState } from 'react';
import MediaPoster from './MediaPoster';

const posterUrl = (poster) => poster
    ? (poster.startsWith('http') ? poster : `https://image.tmdb.org/t/p/w500${poster}`)
    : null;

const mediaStatus = (media, states) => {
    const state = states?.[media.id];
    if (state?.ready) return {key: 'ready', label: 'Prêt à regarder'};
    if (state && state.state !== 'error') return {key: 'enroute', label: 'En route'};
    return {key: 'request', label: 'À demander'};
};

export default function MyWatchlistView({
    medias = [], libraryStates = {}, libraryStatesLoaded = false,
    isDarkMode, onOpenMedia, onRemove, onBrowse,
}) {
    const [filter, setFilter] = useState('all');
    const items = useMemo(() => medias
        .filter((media) => media.isWatchlist)
        .map((media) => ({media, status: mediaStatus(media, libraryStates)}))
        .sort((a, b) => {
            const order = {ready: 0, enroute: 1, request: 2};
            return order[a.status.key] - order[b.status.key]
                || String(a.media.title).localeCompare(String(b.media.title), 'fr');
        }), [medias, libraryStates]);
    const visibleItems = filter === 'all' ? items : items.filter((item) => item.status.key === filter);
    const filters = [
        ['all', 'Tout', items.length],
        ['ready', 'Prêts', items.filter((item) => item.status.key === 'ready').length],
        ['enroute', 'En route', items.filter((item) => item.status.key === 'enroute').length],
        ['request', 'À demander', items.filter((item) => item.status.key === 'request').length],
    ];
    const surface = isDarkMode ? 'border-white/10 bg-white/[0.035] text-white' : 'border-[#e3e8ee] bg-white text-[#0a2540]';

    return <section className="space-y-6" aria-labelledby="my-watchlist-title">
        <header className="flex flex-wrap items-end justify-between gap-4">
            <div>
                <p className="text-xs font-mono font-bold uppercase tracking-[0.2em] text-[#635bff]">CARNET PERSONNEL</p>
                <h1 id="my-watchlist-title" className="mt-1 text-3xl font-serif font-bold">À voir</h1>
                <p className="mt-2 text-sm opacity-70">Tes films et séries à retrouver, qu’ils soient déjà sur le serveur ou non.</p>
            </div>
            <button type="button" onClick={onBrowse} className="rounded-lg bg-[#635bff] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#5048e5]">Découvrir des titres</button>
        </header>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrer ma liste">
            {filters.map(([key, label, count]) => <button key={key} type="button" aria-pressed={filter === key} onClick={() => setFilter(key)} className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${filter === key ? 'border-[#635bff] bg-[#635bff] text-white' : isDarkMode ? 'border-white/15 text-white/75 hover:border-[#635bff]' : 'border-[#e3e8ee] text-[#425466] hover:border-[#635bff]'}`}>
                {label} <span className="ml-1 opacity-70">{count}</span>
            </button>)}
        </div>

        {visibleItems.length ? <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5">
            {visibleItems.map(({media, status}) => <article key={media.id} className={`group overflow-hidden rounded-xl border shadow-sm transition hover:-translate-y-0.5 hover:border-[#635bff]/60 ${surface}`}>
                <button type="button" onClick={() => onOpenMedia(media)} className="block w-full text-left" aria-label={`Ouvrir la fiche de ${media.title}`}>
                    <div className="aspect-[2/3] overflow-hidden bg-slate-900"><MediaPoster src={posterUrl(media.poster)} title={media.title} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" /></div>
                    <div className="p-3">
                        <h2 className="truncate text-sm font-semibold">{media.title}</h2>
                        <p className="mt-1 text-xs opacity-70">{media.type === 'Série' ? 'Série' : 'Film'}{media.year && media.year !== '—' ? ` · ${media.year}` : ''}</p>
                        <span className={`mt-2 inline-flex rounded-full px-2 py-1 text-[11px] font-semibold ${status.key === 'ready' ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400' : status.key === 'enroute' ? 'bg-sky-500/15 text-sky-600 dark:text-sky-400' : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'}`}>{libraryStatesLoaded ? status.label : 'État en cours de vérification'}</span>
                    </div>
                </button>
                <div className="border-t border-current/10 p-2.5">
                    <button type="button" onClick={() => onRemove(media)} className="w-full rounded-lg px-2 py-2 text-xs font-semibold opacity-70 transition hover:bg-rose-500/10 hover:text-rose-500 hover:opacity-100">Retirer de ma liste</button>
                </div>
            </article>)}
        </div> : <div className={`rounded-2xl border p-8 text-center ${surface}`}>
            <p className="text-base font-semibold">{items.length ? 'Aucun titre dans ce filtre.' : 'Ta liste est encore vide.'}</p>
            <p className="mx-auto mt-2 max-w-md text-sm opacity-70">Ajoute un film ou une série depuis sa fiche. Les titres hors serveur resteront ici jusqu’à leur disponibilité.</p>
            <button type="button" onClick={onBrowse} className="mt-5 rounded-lg border border-[#635bff]/40 px-4 py-2 text-xs font-semibold text-[#635bff]">Parcourir le catalogue</button>
        </div>}
    </section>;
}
