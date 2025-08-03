'use client';
import styles from '../pages.module.css';
import FallbackAvatar from './FallbackAvatar';

export default function ProjectOverview({ projectDetails }) {

  const {
    name,
    description,
    image_path,
    totalUsers,
    totalFiles,
    totalProjects,
    growthUsers,
    growthFiles,
    growthProjects,
    chartData = []
  } = projectDetails || {};


  return (
    <div className={styles["frame-2"]}>
      <div className={styles["frame-3"]}>
        <div className={styles["frame-4"]}>
          <span className={styles["project-information"]}>Project Information</span>
        </div>
      </div>

      <div className={styles["frame-5"]}>
        <div className={styles["frame-6"]}>
          {/* Project Header */}
          <div className={styles["frame-7"]}>
            <div className={styles["frame-8"]}>
              <div className={styles["frame-9"]}>

                <FallbackAvatar
                  src={image_path}
                  name={name}
                  className={styles["ellipse"]}
                />

              </div>
            </div>
            <span className={styles["shankharnagar-khanepani"]}>{name || 'Unnamed Project'}</span>
            <span className={styles["best-water-supply"]}>
              {description || 'No project description available.'}
            </span>
          </div>

          {/* Cards */}
          <div className={styles["frame-a"]}><div className={styles["line"]}></div></div>

          <div className={styles["frame-b"]}>
            {/* Total Users Card */}
            <div className={styles["card"]}>
              <div className={styles["content"]}>
                <div className={styles["text"]}><span className={styles["total-users"]}>Total Users</span></div>
                <div className={styles["icon-set"]}><div className={styles["folder-notch"]}></div></div>
              </div>
              <div className={styles["content-c"]}>
                <div className={styles["text-d"]}><span className={styles["total-users-count"]}>{totalUsers || 0}</span></div>
                <div className={styles["icon-text"]}>
                  <div className={styles["text-e"]}><span className={styles["percentage-increase"]}>{growthUsers || '0%'}</span></div>
                  <div className={styles["icon-set-f"]}><div className={styles["arrow-rise"]}></div></div>
                </div>
              </div>
            </div>

            {/* Total Files Card */}
            <div className={styles["card-10"]}>
              <div className={styles["content-11"]}>
                <div className={styles["text-12"]}><span className={styles["total-files"]}>Total Files</span></div>
                <div className={styles["icon-set-13"]}><div className={styles["folder-notch-14"]}></div></div>
              </div>
              <div className={styles["content-15"]}>
                <div className={styles["text-16"]}><span className={styles["total-files-count"]}>{totalFiles || 0}</span></div>
                <div className={styles["icon-text-17"]}>
                  <div className={styles["text-18"]}><span className={styles["percentage-increase-19"]}>{growthFiles || '0%'}</span></div>
                  <div className={styles["icon-set-1a"]}><div className={styles["arrow-rise-1b"]}></div></div>
                </div>
              </div>
            </div>

            {/* Total Projects Card */}
            <div className={styles["card-1c"]}>
              <div className={styles["content-1d"]}>
                <div className={styles["text-1e"]}><span className={styles["total-projects"]}>Total Projects</span></div>
                <div className={styles["icon-set-1f"]}><div className={styles["folder-notch-20"]}></div></div>
              </div>
              <div className={styles["content-21"]}>
                <div className={styles["text-22"]}><span className={styles["total-projects-count"]}>{totalProjects || 0}</span></div>
                <div className={styles["icon-text-23"]}>
                  <div className={styles["text-24"]}><span className={styles["percentage-increase-25"]}>{growthProjects || '0%'}</span></div>
                  <div className={styles["icon-set-26"]}><div className={styles["arrow-rise-27"]}></div></div>
                </div>
              </div>
            </div>
          </div>

          {/* Chart Section (Optional: you can map over chartData here) */}

          {/* Chart Section */}
          <div className={styles["block"]}>
            <div className={styles["group"]}>
              <div className={styles["tap"]}>
                <div className={styles["text-28"]}>
                  <span className={styles["total-users-29"]}>Total Users</span>
                </div>
              </div>
              <div className={styles["tag"]}>
                <div className={styles["dot"]}></div>
                <span className={styles["previous-week"]}>Previous Week</span>
              </div>
              <div className={styles["tap-2a"]}>
                <div className={styles["text-2b"]}>
                  <span className={styles["total-projects-2c"]}>Total Projects</span>
                </div>
              </div>
              <div className={styles["tap-2d"]}>
                <div className={styles["text-2e"]}>
                  <span className={styles["operating-status"]}>Operating Status</span>
                </div>
              </div>
              <div className={styles["text-2f"]}>
                <span className={styles["text-separator"]}>|</span>
              </div>
              <div className={styles["tag-30"]}>
                <div className={styles["dot-31"]}></div>
                <span className={styles["current-week"]}>Current Week</span>
              </div>
            </div>





            <div className={styles["chart"]}>
              <div className={styles["left-text"]}>
                <span className={styles["thirty-million"]}>30M</span>
                <span className={styles["twenty-million"]}>20M</span>
                <span className={styles["ten-million"]}>10M</span>
                <span className={styles["zero"]}>0</span>
              </div>
              <div className={styles["frame-32"]}>
                <div className={styles["line-33"]}>
                  <div className={styles["empty"]}></div>
                  <div className={styles["empty-34"]}></div>
                  <div className={styles["empty-35"]}></div>
                  <div className={styles["empty-36"]}></div>
                </div>
                <div className={styles["bottom-text"]}>
                  <span className={styles["jan"]}>Jan</span>
                  <span className={styles["feb"]}>Feb</span>
                  <span className={styles["mar"]}>Mar</span>
                  <span className={styles["apr"]}>Apr</span>
                  <span className={styles["may"]}>May</span>
                  <span className={styles["jun"]}>Jun</span>
                  <span className={styles["jul"]}>Jul</span>
                </div>
                <div className={styles["empty-37"]}>
                  <div className={styles["frame-38"]}>
                    <div className={styles["tooltip"]}>
                      <div className={styles["text-39"]}>
                        <span className={styles["text-3a"]}>3,256,598</span>
                      </div>
                    </div>
                    <div className={styles["chart-dot"]}></div>
                  </div>
                  <div className={styles["frame-3b"]}></div>
                </div>
              </div>
            </div>
          </div>

          {/* You can use a chart library or use bar heights manually if chartData is static */}
        </div>
      </div>
    </div>
  );
}