'use client';

import { useState } from 'react';
import { signIn, getSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import useLoadingStore from '../../store/loadingStore';
import { useToast } from '../../components/toast/ToastContext';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const { setLoading, loading } = useLoadingStore();
  const { showToast } = useToast();
  const router = useRouter();

  const isEmailValid = email.includes('@') && email.includes('.');
  const isPasswordValid = password.length >= 6;

  const shouldShowEmailError = submitted && !isEmailValid;
  const shouldShowPasswordError = submitted && !isPasswordValid;

  const handleSubmit = async (e) => {
    e?.preventDefault();
    setSubmitted(true);

    if (isEmailValid && isPasswordValid) {
      setLoading(true);

      const result = await signIn("credentials", {
        redirect: false,
        email,
        password,
      });

      if (result.ok) {
        const session = await getSession();
        showToast('Success', 'You have successfully logged in', 'success');

        if (session?.user?.role === "admin" || session?.user?.role === "employee") {
          router.push("/dashboard");
        } else {
          router.push("/dashboard");
        }
      } else {
        showToast('Login failed', 'Invalid email id or password', 'error');
        setLoading(false);
      }
    }
  };

  return (
    <div className="flex min-h-screen bg-ds-white dark:bg-ds-black font-sans">

      {/* Left Image Section */}
      <div className="relative hidden w-0 flex-1 lg:block bg-ds-white dark:bg-ds-black p-2">
        <div className="relative h-full w-full rounded-[24px] overflow-hidden shadow-sm">
          {/* Top Left Branding */}
          <div className="absolute top-0 left-0 p-12 z-20 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-ds-white/10 backdrop-blur-md shadow-lg">
              <svg className="h-6 w-6 text-ds-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <span className="text-2xl font-bold tracking-tight text-white drop-shadow-sm">
              Managefy
            </span>
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 1.05 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="absolute inset-0 h-full w-full"
          >
            {/* Base sharp image */}
            <img
              className="absolute inset-0 h-full w-full object-cover"
              src="/images/loginhero.jpg"
              alt="Managefy Splash"
            />



            {/* Bottom Linear Gradient (spanning full width but restricted to bottom half) */}
            <div className="absolute inset-x-0 bottom-0 h-[80%] bg-gradient-to-t from-black/90 via-black/30 to-transparent" />

            {/* Top Left Gradient (for logo visibility only) */}
            <div className="absolute top-0 left-0 w-[500px] h-[300px] bg-[radial-gradient(ellipse_at_top_left,_var(--tw-gradient-stops))] from-black/70 via-black/10 to-transparent" />

            {/* Overlay Text Content */}
            <div className="absolute bottom-0 left-0 p-16 z-10 flex flex-col justify-end">
              <motion.h2
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.6 }}
                className="text-3xl lg:text-4xl font-semibold tracking-tight text-white max-w-lg leading-tight"
              >
                Managefy - Your all-in-one project management solution!
              </motion.h2>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Right Form Section */}
      <div className="flex flex-1 flex-col justify-center px-4 py-12 sm:px-6 lg:flex-none lg:w-[540px] lg:px-20 xl:px-24 bg-ds-white dark:bg-ds-black z-10">
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="mx-auto w-full max-w-md"
        >
          <div>
            <h2 className="mt-6 text-3xl font-semibold tracking-tight text-ds-black dark:text-ds-white">
              Welcome back
            </h2>
            <p className="mt-2 text-sm text-ds-gray-500">
              Please enter your details to login.
            </p>
          </div>

          <div className="mt-8">
            <form onSubmit={handleSubmit} className="space-y-6">

              <motion.div
                animate={shouldShowEmailError ? { x: [-10, 10, -10, 10, 0] } : {}}
                transition={{ duration: 0.4 }}
              >
                <Input
                  label="Email address"
                  type="email"
                  placeholder="name@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  error={shouldShowEmailError ? "Please enter a valid email address." : ""}
                />
              </motion.div>

              <motion.div
                animate={shouldShowPasswordError ? { x: [-10, 10, -10, 10, 0] } : {}}
                transition={{ duration: 0.4 }}
              >
                <Input
                  label="Password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  error={shouldShowPasswordError ? "Password must be at least 6 characters." : ""}
                />
              </motion.div>

              <div className="flex items-center justify-between mt-2">
                <div className="flex items-center">
                  <input
                    id="remember-me"
                    name="remember-me"
                    type="checkbox"
                    className="h-4 w-4 rounded border-ds-gray-200 text-ds-focus-blue focus:ring-ds-focus-blue"
                  />
                  <label htmlFor="remember-me" className="ml-2 block text-sm text-ds-gray-500">
                    Remember me
                  </label>
                </div>

                <div className="text-sm">
                  <a href="#" className="font-medium text-ds-link-blue hover:text-ds-focus-blue">
                    Forgot password?
                  </a>
                </div>
              </div>

              <div>
                <Button
                  type="submit"
                  className="w-full"
                  isLoading={loading}
                >
                  Sign in
                </Button>
              </div>
            </form>

            <div className="mt-6">
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-ds-gray-100" />
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="bg-ds-white dark:bg-ds-black px-2 text-ds-gray-500">
                    Or continue with
                  </span>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  className="w-full flex h-10 items-center justify-center gap-2 rounded-[var(--ds-radius-button)] border border-ds-gray-100 bg-transparent text-sm font-medium text-ds-black transition-colors hover:bg-ds-gray-50 focus:outline-none focus:ring-2 focus:ring-ds-focus-blue focus:ring-offset-2 dark:text-ds-white dark:hover:bg-ds-gray-100"
                  onClick={() => {
                    setLoading(true);
                    signIn('google', { callbackUrl: '/dashboard' });
                  }}
                >
                  <svg className="h-5 w-5" viewBox="0 0 24 24">
                    <path
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      fill="#4285F4"
                    />
                    <path
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      fill="#34A853"
                    />
                    <path
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                      fill="#FBBC05"
                    />
                    <path
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                      fill="#EA4335"
                    />
                  </svg>
                  <span>Google</span>
                </button>
                <button
                  type="button"
                  className="w-full flex h-10 items-center justify-center gap-2 rounded-[var(--ds-radius-button)] border border-ds-gray-100 bg-transparent text-sm font-medium text-ds-black transition-colors hover:bg-ds-gray-50 focus:outline-none focus:ring-2 focus:ring-ds-focus-blue focus:ring-offset-2 dark:text-ds-white dark:hover:bg-ds-gray-100"
                  onClick={() => console.log('Facebook login')}
                >
                  <svg className="h-5 w-5" fill="#1877F2" viewBox="0 0 24 24">
                    <path
                      d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.469h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.469h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"
                    />
                  </svg>
                  <span>Facebook</span>
                </button>
              </div>
            </div>
          </div>

          <div className="mt-10 flex justify-between items-center text-sm">
            <span className="text-ds-gray-500">Don't have an account?</span>
            <div className="flex gap-4">
              <button type="button" className="font-medium text-ds-black dark:text-ds-white hover:underline">
                Contact Department
              </button>
              <span className="text-gray-300">|</span>
              <a href="/signup" className="font-medium text-ds-link-blue hover:text-ds-focus-blue hover:underline">
                Sign up as Company
              </a>
            </div>
          </div>


        </motion.div>
      </div>
    </div>
  );
}
