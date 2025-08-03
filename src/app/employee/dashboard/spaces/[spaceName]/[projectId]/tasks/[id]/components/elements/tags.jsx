import styles from '../../taskDetail.module.css';
import useTaskStore from '../../../../../../../../../../store/useTaskStore';

export default function Tags() {
    
    const task = useTaskStore((state) => state.task);

    return (

        <div className={styles['button-dc']}>
        <div className={styles['text-dd']}>
            <span className={styles['web-design']}>web design</span>
        </div>
        <div className={styles['text-de']}>
            <span className={styles['web-design-df']}>web design</span>
        </div>
    </div>

    )
};