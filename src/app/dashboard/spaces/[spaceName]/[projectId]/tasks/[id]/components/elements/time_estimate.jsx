import styles from '../../taskDetail.module.css';
import useTaskStore from '../../../../../../../../../store/useTaskStore';
import { differenceInHours } from 'date-fns';

export default function TimeEstimate() {
    const task = useTaskStore((state) => state.task);

    let estimateText = "No dates set";

    if (task?.start_date && task?.end_date) {
        const start = new Date(task.start_date);
        const end = new Date(task.end_date);
        const hours = differenceInHours(end, start);
        
        if (hours > 0) {
            estimateText = `${hours} hr${hours > 1 ? 's' : ''}`;
        } else if (hours === 0) {
            estimateText = "< 1 hr";
        } else {
            estimateText = "Invalid dates";
        }
    }

    return (
        <div className={styles['button-d9']}>
            <div className={styles['text-da']}>
                <span className={styles['in-progress-f8']}>{estimateText}</span>
            </div>
        </div>
    );
};