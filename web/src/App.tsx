import React, { useEffect, useState } from 'react';
import { Home } from './Home';
import { CourseDetail } from './CourseDetail';
import { Resources } from './Resources';

export function App() {
  const [route, setRoute] = useState(location.hash || '#/');
  useEffect(() => {
    const h = () => setRoute(location.hash || '#/');
    window.addEventListener('hashchange', h);
    return () => window.removeEventListener('hashchange', h);
  }, []);

  const parts = route.replace(/^#/, '').split('/').filter(Boolean);
  const view = parts[0] || 'home';

  let body: React.ReactNode;
  if (view === 'course' && parts[1]) body = <CourseDetail id={decodeURIComponent(parts[1])} />;
  else if (view === 'resources') body = <Resources />;
  else body = <Home />;

  return (
    <div style={{ minHeight: '100vh' }}>
      <nav className='topnav'>
        <a href='#/' className='brand'>📚 课程资源库</a>
        <div className='navlinks'>
          <a href='#/' className={view === 'home' ? 'on' : ''}>课件</a>
          <a href='#/resources' className={view === 'resources' ? 'on' : ''}>教材目录</a>
        </div>
      </nav>
      <div className='content'>{body}</div>
    </div>
  );
}