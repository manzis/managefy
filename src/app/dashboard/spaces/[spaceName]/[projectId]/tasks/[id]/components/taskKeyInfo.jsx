import styles from '../taskDetail.module.css';
import useTaskStore from '../../../../../../../../store/useTaskStore';
import TaskTitle from './elements/tasktitle.jsx';
import TaskAssignees from './elements/taskAssignees';
import Status from './elements/status';
import StartDate from './elements/start_date';
import TimeEstimate from './elements/time_estimate';
import Tags from './elements/tags';
import EndDate from './elements/end_date';
import Priority from './elements/priority';
import Approval from './elements/approval';

export default function TaskDescription() {

    const task = useTaskStore((state) => state.task);
    if (!task) return null;

    return (

        <div className={`${styles['frame-bd']} !w-full !max-w-full !box-border overflow-visible`}>

            <TaskTitle />

            <div className={`${styles['frame-bf']} !w-full !max-w-full !box-border !flex-wrap`}>
                <div className={`${styles['frame-c0']} flex-1 min-w-[200px]`}>
                    <div className={styles['frame-c1']}>
                        <div className={styles['icon-text']}>
                            <div className={styles['icon-c2']}>
                                <div className={styles['crosshair']}></div>
                            </div>
                            <div className={styles['text-c3']}>
                                <span className={styles['text-c4']}>Status</span>
                            </div>
                        </div>
                        <div className={styles['icon-text-c5']}>
                            <div className={styles['icon-c6']}>
                                <div className={styles['calendar-blank']}></div>
                            </div>
                            <div className={styles['text-c7']}>
                                <span className={styles['text-c8']}>Start date</span>
                            </div>
                        </div>
                        <div className={styles['icon-text-c9']}>
                            <div className={styles['icon-ca']}>
                                <div className={styles['clock-countdown']}></div>
                            </div>
                            <div className={styles['text-cb']}>
                                <span className={styles['text-cc']}>Time Estimate</span>
                            </div>
                        </div>
                        <div className={styles['icon-text-cd']}>
                            <div className={styles['icon-ce']}>
                                <div className={styles['backspace']}></div>
                            </div>
                            <div className={styles['text-cf']}>
                                <span className={styles['text-d0']}>Tags</span>
                            </div>
                        </div>
                    </div>
                    <div className={styles['frame-d1']}>

                        <Status />
                        <StartDate />
                        <TimeEstimate />
                        <Tags />

                    </div>
                </div>
                <div className={`${styles['frame-e0']} flex-1 min-w-[200px]`}>
                    <div className={styles['frame-e1']}>
                        <div className={styles['icon-text-e2']}>
                            <div className={styles['icon-e3']}>
                                <img src='/icons/assignee.svg' className={styles['crosshair-e4']} />
                            </div>
                            <div className={styles['text-e5']}>
                                <span className={styles['status']}>Assignees</span>
                            </div>
                        </div>
                        <div className={styles['icon-text-e6']}>
                            <div className={styles['icon-e7']}>
                                <img src='/icons/deadline.svg' className={styles['crosshair-e4']} />
                            </div>
                            <div className={styles['text-e9']}>
                                <span className={styles['dates']}>End date</span>
                            </div>
                        </div>
                        <div className={styles['icon-text-ea']}>
                            <div className={styles['icon-eb']}>
                                <img src='/icons/priority.svg' className={styles['crosshair-e4']} />
                            </div>
                            <div className={styles['text-ed']}>
                                <span className={styles['time-estimate']}>Priority</span>
                            </div>
                        </div>
                        <div className={styles['icon-text-ee']}>
                            <div className={styles['icon-ef']}>
                                <img src='/icons/approval.svg' className={styles['crosshair-e4']} />
                            </div>
                            <div className={styles['text-f1']}>
                                <span className={styles['tags']}>Approval</span>
                            </div>
                        </div>
                    </div>
                    <div className={styles['frame-f2']}>

                        <TaskAssignees />

                        <EndDate/>

                        <Priority/>

                       <Approval/>
                    </div>
                </div>
            </div>
        </div>

    )
};