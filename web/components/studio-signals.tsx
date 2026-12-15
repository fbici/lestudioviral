import type { Locale } from "../lib/i18n";
export function StudioSignals({ locale }: { locale: Locale }) {
  const en = locale === "en";
  return (
    <div className="studio-signals" aria-hidden="true">
      <div className="studio-signal studio-signal--frame">
        <span className="studio-signal__cross">＋</span>
        <span>{en ? "Visual composition" : "Composition visuelle"}</span>
        <div className="studio-frame">
          <i />
          <i />
          <i />
        </div>
      </div>
      <div className="studio-signal studio-signal--sound">
        <span>{en ? "Sound & rhythm" : "Son & rythme"}</span>
        <div className="studio-wave">
          {Array.from({ length: 19 }, (_, i) => (
            <i
              key={i}
              style={{
                height: `${16 + ((i * 17) % 43)}px`,
                animationDelay: `${i * 0.08}s`,
              }}
            />
          ))}
        </div>
      </div>
      <div className="studio-signal studio-signal--motion">
        <span>▶</span>
        {en ? "Ideas in motion" : "Les idées en mouvement"}
        <i />
      </div>
    </div>
  );
}
