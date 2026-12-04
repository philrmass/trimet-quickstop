import styles from './UpdateIcon.module.css';

export default function UpdateIcon() {
  return (
    <svg
      className={styles.updateIcon}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M20 12a8 8 0 1 1-2.34-5.66" />
      <polyline points="20 3 20 8 15 8" />
    </svg>
  );
}
