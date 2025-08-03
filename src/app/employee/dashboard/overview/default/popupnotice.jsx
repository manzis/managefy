import Styles from './page.module.css';

export default function Notice() {
  return (

    <div className={Styles['frame-5']}>
    <div className={Styles['frame-6']}>
      <div className={Styles['frame-7']}>
        <div className={Styles['icon-text']}>
          <span className={Styles['system-changed']}>
            The system has been changed to new features , check
            them out
          </span>
        </div>
      </div>
      <div className={Styles['button']}>
        <div className={Styles['text']}>
          <span className={Styles['text-8']}>View </span>
        </div>
      </div>
    </div>
    <div className={Styles['x']}>
      <div className={Styles['x-9']}></div>
    </div>
  </div>

  )};
