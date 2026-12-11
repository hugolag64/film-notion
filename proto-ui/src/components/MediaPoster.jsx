import { useEffect, useState } from 'react';
import Icon from './Icon';

export default function MediaPoster({src, title, className = ''}) {
    const [failed, setFailed] = useState(false);

    useEffect(() => setFailed(false), [src]);

    if (!src || failed) {
        return (
            <div
                role="img"
                aria-label={`Affiche indisponible pour ${title || 'ce titre'}`}
                className={`flex items-center justify-center bg-gradient-to-br from-slate-800 via-slate-900 to-indigo-950 text-white/70 ${className}`}
            >
                <Icon name="film" className="h-7 w-7 opacity-60" />
            </div>
        );
    }

    return (
        <img
            src={src}
            alt=""
            loading="lazy"
            decoding="async"
            onError={() => setFailed(true)}
            className={className}
        />
    );
}
