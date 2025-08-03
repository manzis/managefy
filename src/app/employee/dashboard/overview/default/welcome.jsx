import Styles from './page.module.css';

export default function Welcome({ userData }) {



  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    else if (hour < 18) return 'Good Afternoon';
    else return 'Good Evening';
  };

  const greetingText = getGreeting();
  const userName = userData?.name || 'there';

  return (

<div className={Styles['frame-a']}>
                <div className={Styles['frame-b']}>
                  <div className={Styles['frame-c']}>
                    <div className={Styles['augmented-reality']}></div>
                    <div className={Styles['frame-d']}>
                      <div className={Styles['frame-e']}>
                        <div className={Styles['icon-text-f']}>
                          <div className={Styles['text-10']}>
                            <div className={Styles['text-11']}>
                              <span className={Styles['hello']}>Hello </span>
                              <span className={Styles['manjish']}>{userName},</span>
                              <span className={Styles['empty']}> </span>
                              <span className={Styles['good-morning']}>
                                {greetingText}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className={Styles['frame-12']}>
                        <div className={Styles['icon-text-13']}>
                          <div className={Styles['text-14']}>
                            <span className={Styles['text-15']}>
                              Check out the things you have to do today.
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

  )};
