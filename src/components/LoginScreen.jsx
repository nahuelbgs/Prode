import { useState } from 'react';
import { login, register } from '../services/authService';
import styles from './LoginScreen.module.css';

const TABS = {
  LOGIN: 'login',
  REGISTER: 'register',
};

export default function LoginScreen({ onLogin }) {
  const [tab, setTab] = useState(TABS.LOGIN);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [loading, setLoading] = useState(false);

  function switchTab(next) {
    setTab(next);
    setError('');
    setInfo('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setInfo('');
    setLoading(true);
    try {
      if (tab === TABS.LOGIN) {
        const user = await login(email, password);
        onLogin(user);
      } else {
        const { needsConfirmation, email: registeredEmail } = await register(
          email,
          password,
          displayName
        );
        if (needsConfirmation) {
          setInfo(
            `Te enviamos un mail a ${registeredEmail}. Confirmá tu cuenta y después iniciá sesión.`
          );
          setTab(TABS.LOGIN);
          setPassword('');
          setDisplayName('');
        } else {
          // Auth state change will pick up the session and log the user in
          const user = await login(email, password);
          onLogin(user);
        }
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const isRegister = tab === TABS.REGISTER;
  const canSubmit =
    email.trim() &&
    password &&
    (!isRegister || displayName.trim());

  return (
    <div className={styles.overlay}>
      <div className={styles.card}>
        <div className={styles.logoArea}>
          <span className={styles.trophy}>🏆</span>
          <h1 className={styles.title}>PRODE</h1>
          <p className={styles.subtitle}>FIFA World Cup 2026</p>
          <p className={styles.hosts}>USA · CANADA · MÉXICO</p>
        </div>

        <div className={styles.tabs} role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={!isRegister}
            className={`${styles.tab} ${!isRegister ? styles.tabActive : ''}`}
            onClick={() => switchTab(TABS.LOGIN)}
          >
            Iniciar sesión
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={isRegister}
            className={`${styles.tab} ${isRegister ? styles.tabActive : ''}`}
            onClick={() => switchTab(TABS.REGISTER)}
          >
            Registrarme
          </button>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          {isRegister && (
            <>
              <label className={styles.label} htmlFor="displayName">
                Usuario
              </label>
              <input
                id="displayName"
                className={styles.input}
                type="text"
                value={displayName}
                onChange={(e) => { setDisplayName(e.target.value); setError(''); }}
                placeholder="Cómo te verán en el ranking"
                maxLength={20}
                autoComplete="nickname"
              />
            </>
          )}

          <label className={styles.label} htmlFor="email">Email</label>
          <input
            id="email"
            className={styles.input}
            type="email"
            value={email}
            onChange={(e) => { setEmail(e.target.value); setError(''); }}
            placeholder="tu@email.com"
            autoComplete="email"
            autoFocus={!isRegister}
          />

          <label className={styles.label} htmlFor="password">Contraseña</label>
          <input
            id="password"
            className={styles.input}
            type="password"
            value={password}
            onChange={(e) => { setPassword(e.target.value); setError(''); }}
            placeholder={isRegister ? 'Mínimo 8 caracteres' : 'Tu contraseña'}
            autoComplete={isRegister ? 'new-password' : 'current-password'}
            minLength={8}
          />

          {error && <p className={styles.error}>{error}</p>}
          {info && <p className={styles.info}>{info}</p>}

          <button
            className={styles.btn}
            type="submit"
            disabled={loading || !canSubmit}
          >
            {loading
              ? (isRegister ? 'Creando cuenta...' : 'Entrando...')
              : (isRegister ? 'Crear cuenta' : 'Entrar')}
          </button>
        </form>

        <p className={styles.hint}>
          {isRegister
            ? 'Vas a recibir un mail para confirmar tu cuenta.'
            : '¿Primera vez? Cambiá a "Registrarme" arriba.'}
        </p>
      </div>
    </div>
  );
}
