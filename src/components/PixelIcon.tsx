const art = {
  flask:
    'M5 0h6v2h-1v4h1v2h1v1h1v2h1v1h1v3h-1v1H2v-1H1v-3h1v-1h1V9h1V8h1V6h1V2H5zm2 2v5H6v2h4V7H9V2zm-2 9v2h2v-2zm5 1v2h2v-2z',
  map: 'M0 3h2V2h2V1h2v1h3v1h2V2h2V1h3v12h-2v1h-2v1h-2v-1H7v-1H5v1H3v1H0zm2 1v8h1v-1h1V3H3v1zm4 0v7h2v1h1V5H8V4zm5 1v8h1v-1h2V4h-1v1z',

  home: 'M7 1h2v1h2v2h2v2h2v2h1v2h-2v5H9v-4H7v4H2v-5H0V8h1V6h2V4h2V2h2ZM5 6v2H4v5h1V9h6v4h1V8h-1V6H9V4H7v2z',
  folder: 'M1 2h6v1h2v1h5v1h1v2h1v2h-1v4h-1v1H1v-1H0V3h1zm1 2v4h1V7h10V6H8V5H6V4zm2 5v1H3v2h10V9z',
  book: 'M0 2h6v1h4V2h6v12h-6v1H6v-1H0zm2 2v8h4v1h1V5H6V4zm7 1v8h1v-1h4V4h-4v1z',
  plane:
    'M0 6h3V5h3V4h3V3h3V2h3V1h1v4h-1v3h-1v3h-1v4h-2v-1H9v-2H8v1H7v1H5V9H3V8H0zm5 1v1h2V7h2V6h1V5H9v1H7v1zm4 3v1h2v1h1V9h1V6h-1v1h-1v1h-1v1H9z',
  wind: 'M1 5h8V3H7v1H5V2h1V1h4v1h1v4h-1v1H1zM0 9h13V7h-1V5h2v1h1v4h-1v1H0zM4 12h6v1h1v2h-1v1H7v-2h2v-1H4z',
  rain: 'M4 1h5v1h2v2h2v1h2v1h1v3h-1v1H1V9H0V6h1V5h2V3h1ZM5 3v3H2v2h12V6h-3V5H9V3ZM3 11h2v2H4v2H2v-2h1zM7 12h2v2H8v2H6v-2h1zM12 11h2v2h-1v2h-2v-2h1Z',
  snow: 'M7 0h2v2h2v2H9v3h3V5h2v2h2v2h-2v2h-2V9H9v3h2v2H9v2H7v-2H5v-2h2V9H4v2H2V9H0V7h2V5h2v2h3V4H5V2h2zM3 3h2v2H3zM11 3h2v2h-2zM3 11h2v2H3zM11 11h2v2h-2z',
  calendar:
    'M3 0h2v2h6V0h2v2h2v1h1v11h-1v1H1v-1H0V3h1V2h2zM2 6v7h12V6zM4 7h2v2H4zM7 7h2v2H7zM10 7h2v2h-2zM4 10h2v2H4zM7 10h2v2H7z',
  camera:
    'M5 1h6v1h1v2h3v1h1v8h-1v1H1v-1H0V5h1V4h3V2h1zM7 5h2v1h2v1h1v3h-1v1H9v1H7v-1H5v-1H4V7h1V6h2zM7 7h2v1h1v1H9v1H7V9H6V8h1zM13 5h1v1h-1z',
  check:
    'M1 8h2v1h1v1h2V9h1V8h1V7h1V6h1V5h1V4h1V3h2v2h1v1h-1v1h-1v1h-1v1h-1v1h-1v1H9v1H8v1H7v1H4v-1H3v-1H2v-1H1v-1H0V9h1z',
  download: 'M7 1h2v6h2V5h2v3h-2v2H9v2H7v-2H5V8H3V5h2v2h2zM1 11h2v2h10v-2h2v4H1z',
  right: 'M4 1h2v1h1v1h1v1h1v1h1v1h1v1h1v2h-1v1h-1v1H9v1H8v1H7v1H6v1H4v-3h1v-1h1v-1h1V9h1V7H7V6H6V5H5V4H4z',
  envelope: 'M1 2h14v1h1v10h-1v1H1v-1H0V3h1zM3 4v1h2v1h2v1h2V6h2V5h2V4zM2 7v5h12V7h-2v1h-2v1H6V8H4V7z',
  shuffle:
    'M11 1h2v1h1v1h1v1h1v1h-1v1h-1v1h-1v1h-2V6H9v1H8v2H7v2H6v1H5v1H0v-2h4v-1h1V8h1V6h1V5h1V4h3zM0 4h4v1h1v2H3V6H0zM8 9h2v2h1V9h2v1h1v1h1v1h1v1h-1v1h-1v1h-2v1h-1v-3H9v-1H8z',
  moon: 'M6 1h4v2H7v2H6v4h2v2h3v1h3v-2h1v3h-2v2H5v-1H3v-2H2v-2H1V6h1V4h2V2h2zM12 1h1v2h2v1h-2v2h-1V4h-2V3h2z',
  sun: 'M7 0h2v3H7zM7 13h2v3H7zM0 7h3v2H0zM13 7h3v2h-3zM2 2h2v2H2zM12 2h2v2h-2zM2 12h2v2H2zM12 12h2v2h-2zM6 4h4v1h1v1h1v4h-1v1h-1v1H6v-1H5v-1H4V6h1V5h1z',
  silent: 'M0 6h3V5h1V4h1V3h1V2h2v12H6v-1H5v-1H4v-1H3v-1H0zM10 5h2v2h2V5h2v2h-2v2h2v2h-2V9h-2v2h-2V9h2V7h-2Z',
  sound:
    'M0 6h3V5h1V4h1V3h1V2h2v12H6v-1H5v-1H4v-1H3v-1H0zM10 5h1v1h1v4h-1v1h-1zM12 2h1v1h1v1h1v2h1v4h-1v2h-1v1h-1v1h-1v-2h1v-2h1V6h-1V4h-1z',
  pin: 'M5 0h6v1h2v2h1v6h-1v1h-1v1h-1v2h-1v1H9v2H7v-2H6v-1H5v-2H4v-1H3V9H2V3h1V1h2zM6 2v1H4v5h1v2h1v1h1v1h2v-1h1v-1h1V8h1V3h-2V2zM7 4h2v1h1v2H9v1H7V7H6V5h1z',
  arrow: 'M8 2h2v2h2v2h2v1h2v2h-2v1h-2v2h-2v2H8v-2h1v-2h2V9H0V7h11V6H9V4H8z',
  external: 'M4 2h10v10h-2V6h-2v2H8v2H6v2H4v2H2v-2h2v-2h2V8h2V6h2V4H4z',
  down: 'M1 1h3v2h2v2h4V3h2V1h3v3h-2v2h-2v2H5V6H3V4H1zM1 8h3v2h2v2h4v-2h2V8h3v3h-2v2h-2v2H5v-2H3v-2H1z',
  expand: 'M1 1h5v2H3v3H1zM10 1h5v5h-2V3h-3zM1 10h2v3h3v2H1zM13 10h2v5h-5v-2h3z',
  collapse: 'M4 1h2v5H1V4h3zM10 1h2v3h3v2h-5zM1 10h5v5H4v-3H1zM10 10h5v2h-3v3h-2z',
  pause: 'M3 2h4v12H3zM9 2h4v12H9z',
  play: 'M3 1h2v1h2v2h2v1h2v2h2v2h-2v2H9v1H7v2H5v1H3z',
  star: 'M7 0h2v4h1v2h2v1h4v2h-4v1h-2v2H9v4H7v-4H6v-2H4V9H0V7h4V6h2V4h1z',
  heart: 'M2 2h4v1h1v1h2V3h1V2h4v1h1v1h1v5h-2v2h-2v2h-2v1H9v1H7v-1H6v-1H4v-2H2V9H0V4h1V3h1z',
  clock:
    'M5 1h6v1h2v1h1v2h1v6h-1v2h-1v1h-2v1H5v-1H3v-1H2v-2H1V5h1V3h1V2h2zm0 2v1H4v1H3v6h1v1h1v1h6v-1h1v-1h1V5h-1V4h-1V3zM7 4h2v4h2v2H7z',
}

export type Glyph = keyof typeof art
export function Icon({ name, size = 24 }: { name: Glyph; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true" shapeRendering="crispEdges">
      <path d={art[name]} fill="currentColor" fillRule="evenodd" />
    </svg>
  )
}

export function CatLogo() {
  return (
    <svg
      width="43"
      height="39"
      viewBox="0 0 23 20"
      aria-hidden="true"
      shapeRendering="crispEdges"
      className="cat-logo"
    >
      <path fill="#19132d" d="M1 1h4v1h2v2h9V2h2V1h4v9h1v6h-2v2h-3v1h-3v1H8v-1H5v-1H2v-2H0v-6h1z" />
      <path fill="#fff3dd" d="M2 2h3v1h1v1h2v1h7V4h2V3h1V2h3v9h1v4h-2v2h-3v1H6v-1H3v-2H1v-4h1z" />
      <path fill="#ffaf54" d="M2 2h2v1h2v1h2v1h3v3H9v2H7v1H2zM21 2h-2v1h-2v2h-3v2h2v2h5z" />
      <path fill="#f47960" d="M3 4h1v1h1v2H3zM20 4h-1v1h-1v2h2zM3 13h3v1H3zM17 13h3v1h-3z" />
      <path fill="#f6cfa9" d="M4 16h3v1h9v-1h3v1h-2v1H6v-1H4z" />
      <g fill="#231833">
        <path className="cat-eyes" d="M6 10h2v3H6zM15 10h2v3h-2z" />
        <path d="M11 12h1v2h-1zM9 14h2v1H9zM12 14h2v1h-2z" />
      </g>
    </svg>
  )
}

export function Github({ size = 22 }: { size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} fill="currentColor" viewBox="0 0 24 24">
      <path d="M12 .297C5.37.297 0 5.67 0 12.297c0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61-.546-1.386-1.333-1.755-1.333-1.755-1.09-.745.083-.73.083-.73 1.205.084 1.839 1.237 1.839 1.237 1.07 1.835 2.809 1.305 3.495.998.107-.776.418-1.305.76-1.605-2.665-.305-5.466-1.334-5.466-5.933 0-1.31.465-2.38 1.235-3.22-.122-.303-.535-1.524.115-3.176 0 0 1.008-.322 3.3 1.23A11.53 11.53 0 0 1 12 6.804c1.02.005 2.045.138 3.003.404 2.29-1.552 3.297-1.23 3.297-1.23.653 1.652.24 2.873.118 3.176.77.84 1.232 1.91 1.232 3.22 0 4.61-2.805 5.625-5.475 5.922.43.37.815 1.102.815 2.224 0 1.606-.015 2.896-.015 3.29 0 .32.216.694.825.576C20.565 22.092 24 17.592 24 12.297 24 5.67 18.627.297 12 .297Z" />
    </svg>
  )
}
