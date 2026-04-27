import { calculateMatchPoints, calculateTotalPoints, getPointsLabel } from '../utils/scoring';
import FlagImage from './FlagImage';
import styles from './Dashboard.module.css';

export default function Dashboard({ matches, predictions }) {
  const stats = calculateTotalPoints(predictions, matches);
  const predictedMatches = matches.filter((m) => predictions[m.id]);

  return (
    <section className={styles.section}>
      <h2 className={styles.heading}>Mi Tabla de Puntaje</h2>

      {/* Summary cards */}
      <div className={styles.statsGrid}>
        <StatCard
          label="Puntaje Total"
          value={stats.total}
          suffix="pts"
          highlight
        />
        <StatCard label="Plenos (3 pts)" value={stats.exact} color="green" />
        <StatCard label="Ganador (1 pt)" value={stats.partial} color="yellow" />
        <StatCard label="Errores" value={stats.wrong} color="red" />
        <StatCard label="Pendientes" value={stats.pending} color="blue" />
        <StatCard
          label="Pronósticos"
          value={`${predictedMatches.length}/${matches.length}`}
        />
      </div>

      {/* Progress bar */}
      {matches.length > 0 && (
        <div className={styles.progressContainer}>
          <div className={styles.progressLabel}>
            <span>Progreso de pronósticos</span>
            <span>{Math.round((predictedMatches.length / matches.length) * 100)}%</span>
          </div>
          <div className={styles.progressTrack}>
            <div
              className={styles.progressFill}
              style={{ width: `${(predictedMatches.length / matches.length) * 100}%` }}
            />
          </div>
        </div>
      )}

      {/* Detail table */}
      <div className={styles.tableWrapper}>
        <h3 className={styles.tableTitle}>Detalle por partido</h3>
        {predictedMatches.length === 0 ? (
          <p className={styles.empty}>
            Todavía no ingresaste ningún pronóstico. ¡Ve a "Partidos" y comenzá!
          </p>
        ) : (
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Partido</th>
                <th className={styles.center}>Tu pronóstico</th>
                <th className={styles.center}>Resultado</th>
                <th className={styles.center}>Puntos</th>
              </tr>
            </thead>
            <tbody>
              {predictedMatches.map((match) => {
                const pred = predictions[match.id];
                const pts = calculateMatchPoints(pred, match.result);
                return (
                  <tr key={match.id} className={pts === 3 ? styles.rowExact : pts === 1 ? styles.rowPartial : pts === 0 ? styles.rowWrong : ''}>
                    <td>
                      <div className={styles.matchCell}>
                        <span className={styles.groupTag}>Gr. {match.group}</span>
                        <span className={styles.teams}>
                          <FlagImage teamName={match.teamA.name} teamCode={match.teamA.code} size="sm" />
                          {match.teamA.code}
                          <span className={styles.vs}>vs</span>
                          {match.teamB.code}
                          <FlagImage teamName={match.teamB.name} teamCode={match.teamB.code} size="sm" />
                        </span>
                      </div>
                    </td>
                    <td className={styles.center}>
                      <span className={styles.predScore}>
                        {pred.goalsA} – {pred.goalsB}
                      </span>
                    </td>
                    <td className={styles.center}>
                      {match.result ? (
                        <span className={styles.realScore}>
                          {match.result.goalsA} – {match.result.goalsB}
                        </span>
                      ) : (
                        <span className={styles.noResult}>—</span>
                      )}
                    </td>
                    <td className={styles.center}>
                      <PointsBadge points={pts} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}

function StatCard({ label, value, suffix, highlight, color }) {
  const colorMap = {
    green: styles.cardGreen,
    yellow: styles.cardYellow,
    red: styles.cardRed,
    blue: styles.cardBlue,
  };
  return (
    <div className={`${styles.statCard} ${highlight ? styles.cardHighlight : ''} ${color ? colorMap[color] : ''}`}>
      <span className={styles.statValue}>
        {value}
        {suffix && <span className={styles.statSuffix}>{suffix}</span>}
      </span>
      <span className={styles.statLabel}>{label}</span>
    </div>
  );
}

function PointsBadge({ points }) {
  if (points === null) return <span className={styles.badgePending}>Pendiente</span>;
  if (points === 3) return <span className={styles.badgeExact}>+3 Pleno</span>;
  if (points === 1) return <span className={styles.badgePartial}>+1 Ganador</span>;
  return <span className={styles.badgeWrong}>0 Error</span>;
}
