// page.jsx (or page.tsx)
'use client';
import Styles from './page.module.css';
import Notice from './popupnotice';
import Welcome from "./welcome";
import Stats from "./stats";
import AssignedTask from "./assignedTask";
import React, { useEffect , useState } from 'react';


export default function DefaultPage() {
  const [userData, setUserData] = useState(null);  // <-- define state

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const response = await fetch('/api/users/fetchUsers');
        if (!response.ok) {
          console.error('Failed to fetch user data');
          return;
        }
        const data = await response.json();
        setUserData(data);
      } catch (e) {
        console.error('Error fetching user data:', e);
      }
    };

    fetchUserData();
  }, []);

  return (
    <div className={Styles['main-container']}>

      <div className={Styles['frame-1']}>

        <div className={Styles['frame-2']}>
          <div className={Styles['frame-3']}>
            <div className={Styles['frame-4']}>

              <Notice userData={userData} />


              <Welcome userData={userData}/>
              <div className={Styles['frame-16']}>

                <Stats userData={userData} />

                <AssignedTask userData={userData} />

              </div>

            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
