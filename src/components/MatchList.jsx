import { useState } from 'react';
import MatchCard from './MatchCard';
import styles from './MatchList.module.css';

const GROUPS = ['A', 'B', 'C', 'D', 'E', 'F'];
const FILTERS = [
  { key: 'all', label: 'Todos' },
  { key: 'pending', label: 'Pendientes' },
  { key: 'played', label: 'Jugados' },
];

export default function MatchList({ matches, predictions, onSave }) {
  const [activeGroup, setActiveGroup] = useState('all');
  const [activeFilter, setActiveFilter] = useState('all');

  const filtered = matches.filter((m) => {
    const groupOk = activeGroup === 'all' || m.group === activeGroup;
    const statusOk = activeFilter === 'all' || m.status === activeFilter;
    return groupOk && statusOk;
  });

  return (
    <section className={styles.section}>
      <div className={styles.controls}>
        <div className={styles.filterRow}>
          {FILTERS.map((f) => (
            <button
              key={f.key}
              className={`${styles.filterBtn} ${activeFilter === f.key ? styles.activeFilter : ''}`}
              onClick={() => setActiveFilter(f.key)}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className={styles.groupRow}>
          <button
            className={`${styles.groupBtn} ${activeGroup === 'all' ? styles.activeGroup : ''}`}
            onClick={() => setActiveGroup('all')}
          >
            Todos
          </button>
          {GROUPS.map((g) => (
            <button
              key={g}
              className={`${styles.groupBtn} ${activeGroup === g ? styles.activeGroup : ''}`}
              onClick={() => setActiveGroup(g)}
            >
              Grupo {g}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className={styles.empty}>
          <span>Sin partidos en esta selección</span>
        </div>
      ) : (
        <div className={styles.grid}>
          {filtered.map((match) => (
            <MatchCard
              key={match.id}
              match={match}
              prediction={predictions[match.id] || null}
              onSave={onSave}
            />
          ))}
        </div>
      )}
    </section>
  );
}
