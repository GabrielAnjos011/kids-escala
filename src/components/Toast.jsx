import styles from '../styles/Toast.module.css'

/**
 * Toast notification displayed in the top-right corner.
 * @param {{ msg: string, type: 'ok' | 'warn' | 'error' } | null} toast
 */
export default function Toast({ toast }) {
  if (!toast) return null

  return (
    <div className={`${styles.toast} ${styles[toast.type]}`}>
      {toast.msg}
    </div>
  )
}
