import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function SplashScreen() {
  const navigate = useNavigate();

  // Animation states mapped from Compose
  const [startLogoAnim, setStartLogoAnim] = useState(false);
  const [moveLogo, setMoveLogo] = useState(false);
  const [showText, setShowText] = useState(false);

  useEffect(() => {
    // Step 1: Logo appears
    setStartLogoAnim(true);
    
    // Step 2: Logo moves up after 1200ms
    const t1 = setTimeout(() => {
      setMoveLogo(true);
    }, 1200);

    // Step 3: Show text after another 700ms (1900ms total)
    const t2 = setTimeout(() => {
      setShowText(true);
    }, 1900);

    // Step 4: Navigate after another 1200ms (3100ms total)
    const t3 = setTimeout(() => {
      const isAuth = localStorage.getItem('isAuthenticated') === 'true';
      const role = localStorage.getItem('role');
      if (isAuth) {
        if (role === 'superadmin') {
          navigate('/dashboard', { replace: true });
        } else {
          navigate('/main', { replace: true });
        }
      } else {
        navigate('/auth', { replace: true });
      }
    }, 3100);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [navigate]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-white overflow-hidden relative">
      <div className="flex flex-col items-center justify-center">
        
        {/* Logo + Lottie Container */}
        <div className="w-64 h-64 sm:w-[300px] sm:h-[300px] flex items-center justify-center relative">
          
          {/* LottiePlaceholder: If a splash_anim.json is provided, it goes here */}
          <div className="absolute inset-0 flex items-center justify-center opacity-50 z-0">
             {/* <Lottie animationData={splashAnim} /> */}
          </div>

          <img 
            src="/rllt_logo.png" 
            alt="RLLT Logo"
            className="w-32 h-32 sm:w-[160px] sm:h-[160px] z-10 transition-all duration-[800ms] ease-[cubic-bezier(0.4,0,0.2,1)]"
            style={{
              transform: `
                scale(${startLogoAnim ? 1 : 0.6}) 
                translateY(${moveLogo ? '-120px' : '0px'})
              `,
              opacity: startLogoAnim ? 1 : 0
            }}
          />
        </div>

        {/* Text Fade Animation */}
        <div className="h-4"></div> {/* Spacer equivalent */}
        <h1 
          className="text-2xl sm:text-4xl font-bold text-[#2C3E50] transition-opacity duration-[800ms] ease-linear"
          style={{ opacity: showText ? 1 : 0 }}
        >
          KNOW BE DO
        </h1>

      </div>
    </div>
  );
}
