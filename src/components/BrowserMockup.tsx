interface BrowserMockupProps {
  src: string;
  alt: string;
  urlLabel?: string;
  aspect?: '16/10' | '16/9';
}

export function BrowserMockup({
  src,
  alt,
  urlLabel = 'shristicodex.in/preview',
  aspect = '16/10',
}: BrowserMockupProps) {
  return (
    <div className="browser-frame">
      <div className="browser-chrome">
        <div className="browser-dots" aria-hidden="true">
          <span className="dot-red" />
          <span className="dot-yellow" />
          <span className="dot-green" />
        </div>
        <div className="browser-url">{urlLabel}</div>
      </div>
      <div className="browser-viewport" style={{ aspectRatio: aspect }}>
        <img src={src} alt={alt} loading="lazy" />
      </div>
    </div>
  );
}
