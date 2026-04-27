import { useState, useEffect } from 'react';
import { getLeaderboard } from '../services/matchService';
import styles from './Leaderboard.module.css';

const MEDALS = ['🥇', '🥈', '🥉'];

export default function Leaderboard({ currentUser }) {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getLeaderboard().then((data) => {
      setEntries(data);
      setLoading(false);
    });
  }, [currentUser.id]);

  if (loading) {
    return <div className={styles.loading}>Cargando ranking...</div>;
  }

  if (entries.length === 0) {
    return (
      <section className={styles.section}>
        <h2 className={styles.heading}>Leaderboard</h2>
        <div className={styles.empty}>
          Todavía no hay jugadores registrados. ¡Sé el primero en pronosticar!
        </div>
      </section>
    );
  }

  const topScore = entries[0]?.total ?? 0;

  return (
    <section className={styles.section}>
      <h2 className={styles.heading}>Leaderboard</h2>
      <p className={styles.subheading}>
        Ranking de todos los participantes · {entries.length} jugador{entries.length !== 1 ? 'es' : ''}
      </p>

      {/* Podium for top 3 */}
      {entries.length >= 2 && (
        <div className={styles.podium}>
          {entries.slice(0, Math.min(3, entries.length)).map((entry, i) => (
            <div
              key={entry.username}
              className={`${styles.podiumItem} ${styles[`podium${i + 1}`]}`}
            >
              <span className={styles.podiumMedal}>{MEDALS[i]}</span>
              <div className={styles.podiumBar} style={{ height: `${60 - i * 12}px` }} />
              <span className={styles.podiumName}>
                {entry.username}
                {entry.username === currentUser.displayName && (
                  <span className={styles.youBadge}> tú</span>
                )}
              </span>
              <span className={styles.podiumScore}>{entry.total} pts</span>
            </div>
          ))}
        </div>
      )}

      {/* Full table */}
      <div className={styles.tableWrapper}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th className={styles.rankCol}>#</th>
              <th>Jugador</th>
              <th className={styles.center}>Puntaje</th>
              <th className={styles.center}>Plenos</th>
              <th className={styles.center}>Ganadores</th>
              <th className={styles.center}>Errores</th>
              <th className={styles.center}>Pendientes</th>
            </tr>
          </thead>
          <tbody>
            {entries.map((entry, i) => {
              const isMe = entry.username === currentUser.displayName;
              const barWidth = topScore > 0 ? (entry.total / topScore) * 100 : 0;

              return (
                <tr
                  key={entry.username}
                  className={`${isMe ? styles.myRow : ''} ${i === 0 ? styles.firstRow : ''}`}
                >
                  <td className={styles.rankCol}>
                    <span className={styles.rank}>
                      {MEDALS[i] ?? <span className={styles.rankNum}>{i + 1}</span>}
                    </span>
                  </td>
                  <td>
                    <div className={styles.nameCell}>
                      <span className={styles.username}>
                        {entry.username}
                        {isMe && <span className={styles.youBadge}>tú</span>}
                      </span>
                      <div className={styles.scoreBar}>
                        <div
                          className={styles.scoreBarFill}
                          style={{ width: `${barWidth}%` }}
                        />
                      </div>
                    </div>
                  </td>
                  <td className={styles.center}>
                    <span className={styles.totalScore}>{entry.total}</span>
                  </td>
                  <td className={styles.center}>
                    <span className={styles.exact}>{entry.exact}</span>
                  </td>
                  <td className={styles.center}>
                    <span className={styles.partial}>{entry.partial}</span>
                  </td>
                  <td className={styles.center}>
                    <span className={styles.wrong}>{entry.wrong}</span>
                  </td>
                  <td className={styles.center}>
                    <span className={styles.pending}>{entry.pending}</span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
