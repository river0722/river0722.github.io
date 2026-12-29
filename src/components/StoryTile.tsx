import type { Article } from '../content/articles'
import { Icon } from './PixelIcon'
export function StoryTile({ kind }: { kind: Article['experiment'] }) {
  return (
    <span aria-hidden="true" className={'story-tile tile-' + (kind ?? 'note')}>
      {!kind || kind === 'board' || kind === 'arc' ? (
        <svg viewBox="0 0 42 34" shapeRendering="crispEdges">
          {kind === 'board' ? (
            <>
              <path fill="#121740" d="M10 1H32V4H35V30H32V33H10V30H7V4H10Z" />
              {Array.from({ length: 6 }, (_, i) => (
                <path key={i} d={'M4 ' + (7 + i * 4) + 'h6m22 0h6'} stroke="#ffce85" strokeWidth={2} />
              ))}
              <circle cx="21" cy="17" r="13" fill="#315889" />
              <circle cx="21" cy="17" r="11" fill="#0d1736" />
              <circle
                cx="21"
                cy="17"
                r="9"
                stroke="#7ef8e5"
                strokeWidth="2"
                strokeDasharray="2 2"
                fill="none"
              />
              <path d="M21 17l4-5" stroke="#ffc24e" strokeWidth="2" className="dial-pointer" />
              <rect x="20" y="16" width="3" height="3" fill="#fff" />
            </>
          ) : kind === 'arc' ? (
            <>
              <g stroke="#697dd866" fill="none">
                {[4, 12, 20, 28, 36].map((v) => (
                  <path key={v} d={'M' + v + ' 0v34M0 ' + v + 'h42'} />
                ))}
              </g>
              <path d="M4 25a17 17 0 0 1 34 0" strokeWidth="2" stroke="#83edff" fill="none" />
              <path d="M4 25l8-14H30L38 25" stroke="#ffb02f" strokeWidth="1" fill="none" />
              <path
                d="M3 24h3v3H3zM11 10h3v3h-3zM29 10h3v3h-3zM37 24h3v3h-3Z"
                fill="#ffefaf"
                className="arc-dots"
              />
            </>
          ) : (
            <>
              <rect x="11" y="4" width="20" height="26" fill="#f5dab9" />
              <path d="M14 10h14m-14 6h14m-14 6h10" stroke="#954d60" strokeWidth="2" />
            </>
          )}
        </svg>
      ) : (
        <svg viewBox="0 0 42 34" shapeRendering="crispEdges">
          <path d="M4 8h4v1H4zM33 6h6v1h-6zM25 3h1v1h-1zM16 11h1v1h-1zM9 4h1v1H9z" fill="#ffe2ce" />
          <circle cx="23" cy="16" r="7" fill={kind === 'depth' ? '#fff' : '#ffe69a'} />
          <path
            d="M0 10h4v3h5v3h4v2h4v2h8v-3h6v-3h4v-3h7v23H0Z"
            fill={kind === 'depth' ? '#4861bd' : '#894077'}
          />
          <path d="M0 14h3v2h4v2h5v2h5v2h14v-2h3v-2h6v-1h2v10H0Z" fill="#35295c" />
          <path d="M0 23H42V34H0Z" fill={kind === 'depth' ? '#4281bf' : '#be6089'} />
          <path
            d="M16 23h14v1H16zM18 25h8v1h-8zM21 27h8v1h-8zM17 29h7v1h-7zM23 31h4v1h-4z"
            fill={kind === 'depth' ? '#8efafa' : '#ffd67a'}
            className="lake-strips"
          />
          <path d="M0 21h4v4h5v2h5v2h5v5H0zM42 22h-3v4h-4v3h-3v2h-4v3h14z" fill="#171438" />
          {kind === 'depth' && (
            <g className="snowy">
              {Array.from({ length: 29 }, (_, i) => (
                <rect
                  key={i}
                  x={(i * 13) % 42}
                  y={((i * 7) % 40) - 6}
                  width={i % 3 === 2 ? 2 : 1}
                  height="1"
                  fill="#cff7ff"
                />
              ))}
            </g>
          )}
        </svg>
      )}
      {kind === 'glass' && (
        <span className="tiny-lens">
          <Icon name="star" size={13} />
        </span>
      )}
    </span>
  )
}
