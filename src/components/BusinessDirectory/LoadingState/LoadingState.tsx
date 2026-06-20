import styles from "./LoadingState.module.css";

const SKELETON_COUNT = 6;

export const LoadingState = () => (
  <div className={styles.container}>
    <div className={styles.grid}>
      {Array.from({ length: SKELETON_COUNT }, (_, i) => (
        <div key={i} className={styles.card}>
          <div className={styles.cover} />
          <div className={styles.body}>
            <div className={styles.avatar} />
            <div className={styles.info}>
              <div className={styles.name} />
              <div className={styles.badges}>
                <div className={styles.badge} />
                <div className={styles.badge} />
              </div>
              <div className={styles.meta}>
                <div className={styles.meta_line} />
                <div className={styles.meta_line} />
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  </div>
);
