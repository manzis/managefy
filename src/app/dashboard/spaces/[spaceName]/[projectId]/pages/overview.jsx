import styles from './pages.module.css';
import OverviewActivity from './components/overviewactivity';
import OverveiwInformation from './components/overviewinformation';

export default function ProjectOverview({ projectDetails }) {

  console.log('Project Details in Overview:', projectDetails); 

  return (
    <div className={styles["frame-1"]}>
      <OverveiwInformation projectDetails={projectDetails} />
      <OverviewActivity projectDetails={projectDetails} />
    </div>
  );
}
