import styles from './Header.module.css';

const TABS = [
  { key: 'matches', label: 'Partidos' },
  { key: 'dashboard', label: 'Mi Tabla' },
  { key: 'leaderboard', label: 'Ranking' },
];

export default function Header({ totalPoints, activeTab, onTabChange, currentUser, onLogout }) {
  return (
    <header className={styles.header}>
      <div className={styles.brand}>
        <img className={styles.trophy} src="https://digitalhub.fifa.com/m/1a33060ce1c1c4d6/original/WC26_Logo.png" alt="Trophy" />
        <div>
          <h1 className={styles.title}>PRODE</h1>
          <p className={styles.subtitle}>FIFA World Cup 2026</p>
        </div>
      </div>

      <div className={styles.scoreChip}>
        <span className={styles.scoreLabel}>Puntaje</span>
        <span className={styles.scoreValue}>{totalPoints}</span>
        <span className={styles.scorePts}>pts</span>
      </div>

      <nav className={styles.nav}>
        {TABS.map((tab) => (
          <button
            key={tab.key}
            className={`${styles.tab} ${activeTab === tab.key ? styles.active : ''}`}
            onClick={() => onTabChange(tab.key)}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      <div className={styles.user}>
        <span className={styles.userLabel}>Jugador</span>
        <span className={styles.userName}>{currentUser.displayName}</span>
        <button className={styles.logoutBtn} onClick={onLogout} title="Cambiar usuario">
          Salir
        </button>
      </div>
    </header>
  );
}
