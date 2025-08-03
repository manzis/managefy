// app/not-found.jsx
'use client';

import Link from 'next/link';

export default function NotFound() {
  return (
    <div style={{width: '100%', display: 'flex', height:'100%', alignItems:'center'}}>
    <div style={{ width: '100%', display: 'flex',flexDirection:'column', height:'100%', alignItems:'center',padding: '50px', textAlign: 'center' }}>
      <h1 style={{ fontSize: '48px' }}>404</h1>
      <p style={{ fontSize: '18px' }}>Oops! Page not found.</p>
      <Link href="/" style={{ marginTop: '20px', display: 'inline-block', color: 'blue' }}>
        Go back to homepage
      </Link>
    </div>
    </div>
  );
}
