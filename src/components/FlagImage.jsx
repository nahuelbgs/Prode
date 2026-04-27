import { getFlagUrl } from '../utils/flags';
import styles from './FlagImage.module.css';

/**
 * @param {string}  teamName  - Spanish name (e.g. "Argentina")
 * @param {string}  teamCode  - 3-letter code, alt text + fallback (e.g. "ARG")
 * @param {'sm'|'md'|'lg'}  size
 * @param {boolean} circle    - render as a circle instead of rectangle
 */
export default function FlagImage({ teamName, teamCode, size = 'md', circle = false }) {
  const url = getFlagUrl(teamName);
  const sizeClass = circle ? styles[`circle-${size}`] : styles[size];

  if (!url) {
    return <span className={styles.fallback}>{teamCode}</span>;
  }

  return (
    <img
      src={url}
      alt={teamName}
      className={`${styles.flag} ${sizeClass}`}
      loading="lazy"
      draggable={false}
    />
  );
}
