'use client';

import { useState, useRef } from 'react';
import '../../styles/globals.css';
import styles from './login.module.css';
import { signIn, getSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import useLoadingStore from '../../store/loadingStore'; // adjust path as needed
import { useToast } from '../../components/toast/ToastContext'; // ✅ Import useToast

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const { setLoading } = useLoadingStore();
  const { showToast } = useToast(); // ✅ Use the showToast function

  const emailRef = useRef(null);
  const passwordRef = useRef(null);

  const isEmailValid = email.includes('@') && email.includes('.');
  const isPasswordValid = password.length >= 6;

  const shouldShowEmailError = submitted && !isEmailValid;
  const shouldShowPasswordError = submitted && !isPasswordValid;

  const router = useRouter();

  const handleSubmit = async () => {
    setSubmitted(true);
  
    if (!isEmailValid) triggerShake(emailRef);
    if (!isPasswordValid) triggerShake(passwordRef);
  
    if (isEmailValid && isPasswordValid) {
      setLoading(true); // Start loading
  
      const result = await signIn("credentials", {
        redirect: false,
        email,
        password,
      });
  
      if (result.ok) {
        const session = await getSession();
  
        if (session?.user?.role === "admin") {
          router.push("/dashboard");
        } else if (session?.user?.role === "employee") {
          router.push("/employee/dashboard");
        } else {
          router.push("/dashboard"); // fallback
        }
  
        showToast('Success', 'You have successfully logged in', 'success'); 
      } else {
        showToast('Login failed', 'Invalid email id or password', 'error'); 
        setLoading(false);
      }
    }
  };
  

  
  const triggerShake = (ref) => {
    if (!ref.current) return;
    ref.current.classList.remove(styles.shake);
    void ref.current.offsetWidth; // force reflow to restart animation
    ref.current.classList.add(styles.shake);
  };

  return (
    <div className={styles['main-container']}>
      <div className={styles['frame-1']}>
        <div className={styles.content}>
          <div className={styles['frame-2']}>
            <div className={styles['frame-3']}>
              <div className={styles['text-supporting-text']}>
                <span className={styles.text}>Login</span>
                <span className={styles['supporting-text']}>
                  Please enter your details to login.
                </span>
              </div>

              <div className={styles['content-4']}>
                <div className={styles.form}>
                  {/* Email Input */}
                  <div className={styles['frame-5']}>
                    <span className={styles.label}>Email</span>
                    <div
                      ref={emailRef}
                      className={`${styles.input} ${shouldShowEmailError ? styles.error : ''}`}
                    >
                      <div className={styles['content-6']}>
                        <div className={styles['icon-text']}>
                          <div className={styles['text-7']}>
                            <input
                              type="email"
                              placeholder="Enter your email"
                              className={styles['text-8']}
                              value={email}
                              onChange={(e) => setEmail(e.target.value)}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                    {shouldShowEmailError && (
                      <div className={styles['validation']}>Email ID not valid</div>
                    )}
                  </div>

                  {/* Password Input */}
                  <div className={styles['frame-9']}>
                    <span className={styles['label-a']}>Password</span>
                    <div
                      ref={passwordRef}
                      className={`${styles['input-b']} ${shouldShowPasswordError ? styles.error : ''}`}
                    >
                      <div className={styles['content-c']}>
                        <div className={styles['icon-text-d']}>
                          <div className={styles['text-e']}>
                            <input
                              type="password"
                              className={styles['text-f']}
                              placeholder="Enter your password"
                              value={password}
                              onChange={(e) => setPassword(e.target.value)}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                    {shouldShowPasswordError && (
                      <div className={styles['validation']}>
                        Password must be at least 6 characters
                      </div>
                    )}
                  </div>
                </div>

                {/* Remember + Forgot */}
                <div className={styles.row}>
                  <div className={styles.checkbox}>
                    <div className={styles['checkbox-10']}>
                      <div className={styles['checkbox-base']} />
                    </div>
                    <span className={styles['text-11']}>Remember for 30 days</span>
                  </div>
                  <div className={styles.button}>
                    <div className={styles['button-base']}>
                      <span className={styles['text-12']}>Forgot password?</span>
                    </div>
                  </div>
                </div>

                {/* Sign In Button */}
                <div className={styles['frame-13']}>
                  <button className={styles['input-14']} onClick={handleSubmit}>
                    <div className={styles['content-15']}>
                      <div className={styles['icon-text-16']}>
                        <div className={styles['text-17']}>
                          <span className={styles['sign-in']}>Sign in</span>
                        </div>
                      </div>
                    </div>
                  </button>
                </div>
              </div>

              {/* Footer Section */}
              <div className={styles['row-18']}>
                <span className={styles['text-19']}>Don’t have an account?</span>
                <div className={styles['button-1a']}>
                  <div className={styles['button-base-1b']}>
                    <button className={styles['text-1c']}>Contact your Department</button>
                  </div>
                </div>
              </div>
            </div>

            <div className={styles['frame-1d']}>
              <div className={styles['frame-1e']}>
                <span className={styles['staff-login']}>Staff Login</span>
              </div>
            </div>
          </div>

          <div className={styles['frame-1f']}>
            <img src='/icons/splash.png' className={styles['fb-img']} />
          </div>
        </div>
      </div>
    </div>
  );
}
