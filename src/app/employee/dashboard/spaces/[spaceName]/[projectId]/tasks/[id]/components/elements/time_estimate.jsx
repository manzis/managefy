import styles from '../../taskDetail.module.css';
import useTaskStore from '../../../../../../../../../../store/useTaskStore';

export default function TimeEstimate() {
    
    const task = useTaskStore((state) => state.task);

    return (

        <div className={styles['button-d9']}>
        <div className={styles['text-da']}>
            <span className={styles['in-progress-f8']}>4 hours</span>
        </div>
    </div>

    )
};