import { useState, useEffect } from 'react';
import { calculateMatchPoints, getPointsLabel } from '../utils/scoring';
import styles from './PredictionInput.module.css';

export default function PredictionInput({ match, prediction, onSave }) {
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

  const points = prediction ? calculateMatchPoints(prediction, match.result) : null;
  const isValid = goalsA !== '' && goalsB !== '' && Number(goalsA) >= 0 && Number(goalsB) >= 0;
  const isDirty =
    !prediction ||
    Number(goalsA) !== prediction.goalsA ||
    Number(goalsB) !== prediction.goalsB;

  function handleInput(setter) {
    return (e) => {
      const val = e.target.value.replace(/[^0-9]/g, '');
      if (val === '' || Number(val) <= 99) {
        setter(val);
        setSaved(false);
      }
    };
  }

  function handleSave() {
    if (!isValid) return;
    onSave(match.id, Number(goalsA), Number(goalsB));
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  const pointsBadgeClass =
    points === 3 ? styles.badgeExact
    : points === 1 ? styles.badgePartial
    : points === 0 ? styles.badgeWrong
    : '';

  // Determine what to show in the fixed-height status row
  let statusContent = null;
  if (prediction && points !== null) {
    statusContent = (
      <span className={`${styles.pointsBadge} ${pointsBadgeClass}`}>
        <span className={styles.pointsNum}>{points}</span>
        <span className={styles.pointsText}>pts · {getPointsLabel(points)}</span>
      </span>
    );
  } else if (prediction && points === null) {
    statusContent = <span className={styles.pendingText}>Esperando resultado</span>;
  } else if (!prediction) {
    statusContent = <span className={styles.hintText}>Ingresá tu pronóstico</span>;
  }

  return (
    <div className={styles.container}>
      {/* Row 1: inputs — always same height */}
      <div className={styles.inputs}>
        <input
          className={styles.goalsInput}
          type="text"
          inputMode="numeric"
          value={goalsA}
          onChange={handleInput(setGoalsA)}
          onKeyDown={(e) => e.key === 'Enter' && handleSave()}
          placeholder="–"
          disabled={match.status === 'played'}
          aria-label={`Goles ${match.teamA.name}`}
          maxLength={2}
        />
        <span className={styles.separator}>:</span>
        <input
          className={styles.goalsInput}
          type="text"
          inputMode="numeric"
          value={goalsB}
          onChange={handleInput(setGoalsB)}
          onKeyDown={(e) => e.key === 'Enter' && handleSave()}
          placeholder="–"
          disabled={match.status === 'played'}
          aria-label={`Goles ${match.teamB.name}`}
          maxLength={2}
        />
      </div>

      {/* Row 2: action button — always same height (hidden placeholder when played) */}
      <div className={styles.actionRow}>
        {match.status !== 'played' ? (
          <button
            className={`${styles.saveBtn} ${saved ? styles.savedBtn : ''} ${!isDirty && prediction ? styles.savedBtn : ''}`}
            onClick={handleSave}
            disabled={!isValid || !isDirty}
          >
            {saved ? '✓ Guardado' : isDirty && prediction ? 'Editar' : prediction ? '✓ Guardado' : 'Guardar'}
          </button>
        ) : (
          <span className={styles.playedLabel}>Resultado oficial</span>
        )}
      </div>

      {/* Row 3: status badge — always same height */}
      <div className={styles.statusRow}>
        {statusContent}
      </div>
    </div>
  );
}
