import { useState, useEffect } from 'react';
import FlagImage from './FlagImage';
import { calculateMatchPoints, getPointsLabel } from '../utils/scoring';
import styles from './MatchCard.module.css';

export default function MatchCard({ match, prediction, onSave }) {
  const [goalsA, setGoalsA] = useState('');
  const [goalsB, setGoalsB] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (prediction) {
      setGoalsA(String(prediction.goalsA));
      setGoalsB(String(prediction.goalsB));
    } else {
      setGoalsA('');
      setGoalsB('');
    }
    setSaved(false);
  }, [prediction, match.id]);

  const points   = prediction ? calculateMatchPoints(prediction, match.result) : null;
  const isPlayed = match.status === 'played';
  const isValid  = goalsA !== '' && goalsB !== '';
  const isDirty  = !prediction || Number(goalsA) !== prediction.goalsA || Number(goalsB) !== prediction.goalsB;

  function handleInput(setter) {
    return (e) => {
      const val = e.target.value.replace(/[^0-9]/g, '');
      if (val === '' || Number(val) <= 99) { setter(val); setSaved(false); }
    };
  }

  function handleSave() {
    if (!isValid || !isDirty) return;
    onSave(match.id, Number(goalsA), Number(goalsB));
    setSaved(true);
    setTimeout(() => setSaved(false), 2200);
  }

  const accentClass = points === 3 ? styles.exact : points === 1 ? styles.partial : points === 0 && isPlayed ? styles.wrong : '';

  const dateStr = new Date(match.date + 'T00:00:00').toLocaleDateString('es-AR', {
    weekday: 'short', day: 'numeric', month: 'short',
  });

  return (
    <article className={`${styles.card} ${accentClass}`}>

      {/* ── Header ── */}
      <div className={styles.header}>
        <span className={styles.groupPill}>Grupo {match.group} · Fecha {match.matchday}</span>
        <span className={styles.dateTime}>{dateStr} · {match.time}hs</span>
      </div>

      {/* ── Teams ── */}
      <div className={styles.matchup}>

        {/* Team A: flag LEFT of code */}
        <div className={styles.team}>
          <FlagImage teamName={match.teamA.name} teamCode={match.teamA.code} size="md" />
          <div className={styles.teamInfo}>
            <span className={styles.teamCode}>{match.teamA.code}</span>
            <span className={styles.teamName}>{match.teamA.name}</span>
          </div>
        </div>

        {/* Center */}
        <div className={styles.centerCol}>
          {isPlayed && match.result ? (
            <span className={styles.officialScore}>
              {match.result.goalsA}<em>–</em>{match.result.goalsB}
            </span>
          ) : (
            <span className={styles.vs}>VS</span>
          )}
        </div>

        {/* Team B: code RIGHT of flag (mirrored) */}
        <div className={`${styles.team} ${styles.teamRight}`}>
          <FlagImage teamName={match.teamB.name} teamCode={match.teamB.code} size="md" />
          <div className={`${styles.teamInfo} ${styles.teamInfoRight}`}>
            <span className={styles.teamCode}>{match.teamB.code}</span>
            <span className={styles.teamName}>{match.teamB.name}</span>
          </div>
        </div>

      </div>

      {/* ── Venue ── */}
      <div className={styles.venue}>
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
          <circle cx="12" cy="10" r="3"/>
        </svg>
        {match.venue}
      </div>

      {/* ── Prediction / Result bar ── */}
      <div className={styles.predBar}>
        {isPlayed ? (
          /* Result state */
          <div className={styles.resultRow}>
            {prediction ? (
              <>
                <div className={styles.predCenter}>
                  <span className={styles.predLabel}>Tu pronóstico</span>
                  <span className={styles.predScoreSmall}>{prediction.goalsA}–{prediction.goalsB}</span>
                </div>
                {points !== null && (
                  <span className={`${styles.badge} ${styles[`badge${points}`]}`}>
                    {points === 3 ? '🎯 Pleno' : points === 1 ? '✓ Ganador' : '✗ Error'} · {points}pts
                  </span>
                )}
              </>
            ) : (
              <span className={styles.noPred}>Sin pronóstico</span>
            )}
          </div>
        ) : (
          /* Prediction input state */
          <div className={styles.inputRow}>
            <div className={styles.predCenter}>
              <span className={styles.predLabel}>Pronóstico</span>
              <div className={styles.inputs}>
                <input
                  className={styles.goalsInput}
                  type="text" inputMode="numeric"
                  value={goalsA} onChange={handleInput(setGoalsA)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSave()}
                  placeholder="0" disabled={isPlayed} maxLength={2}
                  aria-label={`Goles ${match.teamA.name}`}
                />
                <span className={styles.dash}>–</span>
                <input
                  className={styles.goalsInput}
                  type="text" inputMode="numeric"
                  value={goalsB} onChange={handleInput(setGoalsB)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSave()}
                  placeholder="0" disabled={isPlayed} maxLength={2}
                  aria-label={`Goles ${match.teamB.name}`}
                />
              </div>
            </div>
            <button
              className={`${styles.saveBtn} ${(saved || (prediction && !isDirty)) ? styles.savedBtn : ''}`}
              onClick={handleSave}
              disabled={!isValid || !isDirty}
            >
              {saved || (prediction && !isDirty) ? '✓ Guardado' : 'Guardar'}
            </button>
          </div>
        )}
      </div>

    </article>
  );
}
