import type { PerfilBartle } from '../../types/Ranking';

interface BartleProfileProps {
  perfil: PerfilBartle;
}

export default function BartleProfile({ perfil }: BartleProfileProps) {
  const total =
    perfil.puntosAchiever +
    perfil.puntosExplorer +
    perfil.puntosSocializer +
    perfil.puntosKiller;

  const bars = [
    { key: 'achiever', label: 'Triunfador', value: perfil.puntosAchiever },
    { key: 'explorer', label: 'Explorador', value: perfil.puntosExplorer },
    { key: 'socializer', label: 'Social', value: perfil.puntosSocializer },
    { key: 'killer', label: 'Competidor', value: perfil.puntosKiller },
  ];

  return (
    <div className="bartle-profile">
      <h3>Tu perfil Bartle: {perfil.tituloPerfil}</h3>
      {bars.map((bar) => (
        <div key={bar.key} className="bartle-bar-row">
          <span className="bartle-bar-label">{bar.label}</span>
          <div className="bartle-bar-track">
            <div
              className={`bartle-bar-fill ${bar.key}`}
              style={{ width: total > 0 ? `${(bar.value / total) * 100}%` : '0%' }}
            />
          </div>
          <span className="bartle-bar-value">{bar.value}</span>
        </div>
      ))}
    </div>
  );
}
