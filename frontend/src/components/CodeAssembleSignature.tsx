const BRAND_CHARS = 'SHRISTICODEX'.split('');

const CODE_LINES = [
  'const architecture = await scope({ clarity: true, mobileFirst: true });',
  'const system = assemble(["UI/UX", "React", "TypeScript", "Conversion"]);',
  'export default deploy(system, { brand: "ShristiCodex", status: "LIVE" });',
];

export function CodeAssembleSignature() {
  return (
    <div className="code-signature-wrap">
      <div className="code-lines-stream" aria-hidden="true">
        {CODE_LINES.map((line, i) => (
          <div key={line} className="code-stream-line">
            <span className="code-line-num">0{i + 1}</span>
            <span className="code-line-text">{line}</span>
          </div>
        ))}
      </div>

      <div className="code-brand-assemble" aria-label="ShristiCodex">
        <span className="code-bracket" aria-hidden="true">&lt;</span>
        <span className="code-wordmark">
          {BRAND_CHARS.map((char, idx) => (
            <span
              key={`${char}-${idx}`}
              className={`code-char ${idx >= 7 ? 'is-accent' : ''}`}
              style={{ animationDelay: `${idx * 55}ms` }}
            >
              {char}
            </span>
          ))}
        </span>
        <span className="code-cursor" aria-hidden="true">_</span>
        <span className="code-bracket" aria-hidden="true">/&gt;</span>
      </div>
    </div>
  );
}
