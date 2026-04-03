import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function AuthScreen() {
  const navigate = useNavigate();

  // Mode: 'login' | 'register'
  const [mode, setMode] = useState('login');

  // Registration states
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [registerPin, setRegisterPin] = useState('');
  const [forgotEmail, setForgotEmail] = useState('');
  
  // Login states
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPin, setLoginPin] = useState('');
  const [errorLine, setErrorLine] = useState('');
  const [currentUser, setCurrentUser] = useState(null);

  // Auto-switch to register if no user is found
  useEffect(() => {
    const existingUser = localStorage.getItem('appUser');
    if (!existingUser) {
      setMode('register');
    } else {
      const parsedUser = JSON.parse(existingUser);
      setCurrentUser(parsedUser);
      setLoginEmail(parsedUser.email);
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('appUser');
    localStorage.removeItem('isAuthenticated');
    setCurrentUser(null);
    setMode('register');
    setErrorLine('');
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!username || !email || !mobile || registerPin.length !== 4) {
      setErrorLine('Please fill all fields and set a 4-digit PIN.');
      return;
    }
    setErrorLine('');
    try {
      const resp = await fetch('/api/users/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, email, mobile, pin: registerPin })
      });
      if (!resp.ok) {
        let errorMsg = 'Registration failed';
        try {
          const errorData = await resp.clone().json();
          if (errorData && errorData.detail) {
             errorMsg = typeof errorData.detail === 'string' ? errorData.detail : JSON.stringify(errorData.detail);
          }
        } catch (e) {
          const rawText = await resp.text();
          errorMsg = `Server Error: ${resp.status} - ${rawText.substring(0, 50)}...`;
        }
        throw new Error(errorMsg);
      }
      const data = await resp.json();
      
      const sessionUser = { id: data.id, username: data.username, email: data.email, mobile: data.mobile };
      localStorage.setItem('appUser', JSON.stringify(sessionUser));
      setCurrentUser(sessionUser);
      localStorage.setItem('isAuthenticated', 'true');
      navigate('/main', { replace: true });
    } catch (err) {
      setErrorLine(err.message);
    }
  };

  const handleKeyPress = (key) => {
    setErrorLine('');
    if (key === 'clear') {
      setLoginPin('');
      return;
    }
    if (key === 'delete') {
      setLoginPin(prev => prev.slice(0, -1));
      return;
    }
    if (loginPin.length < 4) {
      const newPin = loginPin + key;
      setLoginPin(newPin);
      
      // Auto-submit if PIN length is 4
      if (newPin.length === 4) {
         validateLogin(newPin);
      }
    }
  };

  const validateLogin = async (pinToTest) => {
    if (!loginEmail) {
      setErrorLine('Please enter your Registered Email ID first.');
      setLoginPin('');
      return;
    }
    
    // Super Admin redirect interception
    if (loginEmail === 'admin@rllt.com' && pinToTest === '2026') {
      localStorage.setItem('isAuthenticated', 'true');
      localStorage.setItem('role', 'superadmin');
      localStorage.setItem('appUser', JSON.stringify({ id: 0, username: 'Super Admin', email: 'admin@rllt.com' }));
      navigate('/dashboard', { replace: true });
      return;
    }

    try {
      const resp = await fetch('/api/users/verify-pin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail, pin: pinToTest })
      });
      if (!resp.ok) {
        let errorMsg = 'Login failed';
        try {
          const errorData = await resp.clone().json();
          if (errorData && errorData.detail) errorMsg = errorData.detail;
        } catch (e) {
          const rawText = await resp.text();
          errorMsg = `Server Error: ${resp.status} - ${rawText.substring(0, 50)}...`;
        }
        throw new Error(errorMsg);
      }
      
      const data = await resp.json();
      
      const sessionUser = { id: data.user.id, username: data.user.username, email: data.user.email, mobile: data.user.mobile };
      localStorage.setItem('appUser', JSON.stringify(sessionUser));
      setCurrentUser(sessionUser);
      
      localStorage.setItem('isAuthenticated', 'true');
      navigate('/main', { replace: true });
    } catch (err) {
      setErrorLine(err.message);
      setLoginPin('');
    }
  };

  const handleForgotPin = async (e) => {
    e.preventDefault();
    if (!forgotEmail) {
      setErrorLine('Please enter your registered email.');
      return;
    }
    setErrorLine('');
    try {
      const resp = await fetch('/api/users/forgot-pin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: forgotEmail })
      });
      if (!resp.ok) {
        let errorMsg = 'Reset failed';
        try {
          const errorData = await resp.clone().json();
          if (errorData && errorData.detail) errorMsg = errorData.detail;
        } catch (e) {
          const rawText = await resp.text();
          errorMsg = `Server Error: ${resp.status} - ${rawText.substring(0, 50)}...`;
        }
        throw new Error(errorMsg);
      }
      const data = await resp.json();
      
      const sessionUser = { id: data.user.id, username: data.user.username, email: data.user.email, mobile: data.user.mobile };
      localStorage.setItem('appUser', JSON.stringify(sessionUser));
      setCurrentUser(sessionUser);
      
      alert(`MOCK EMAIL DELIVERY:\n\nYour temporary 15-minute PIN is: ${data.temp_pin}`);
      
      setMode('login');
      setForgotEmail('');
    } catch (err) {
      setErrorLine(err.message);
    }
  };

  return (
    <div className="min-h-screen bg-[#F0F2F5] flex flex-col items-center justify-center p-4 font-sans relative">
      
      {/* Main Card container */}
      <div className="w-full max-w-[400px] bg-white rounded-[24px] shadow-2xl overflow-hidden flex flex-col relative z-10">
        
        {/* Blue Header Section */}
        <div className="relative bg-[#1a73e8] w-full pt-12 pb-[50px] flex items-center justify-center">
          
          {/* The logo inside a white circle */}
          <div className="w-[84px] h-[84px] bg-white rounded-full flex items-center justify-center z-10 shadow-md overflow-hidden relative border-2 border-[#1a73e8]">
            <img src="/rllt_logo.png" alt="Logo" className="w-[85%] h-[85%] object-contain" />
          </div>
          
          {/* Wave SVG cutting into the blue (white path) is placed at the absolute bottom connecting to the white background of the form */}
          <div className="absolute bottom-[-1px] left-0 right-0 w-full overflow-hidden leading-[0]">
            <svg viewBox="0 0 1440 320" className="w-full block h-auto aspect-auto" preserveAspectRatio="none">
              <path fill="#ffffff" d="M0,256L48,229.3C96,203,192,149,288,154.7C384,160,480,224,576,218.7C672,213,768,139,864,128C960,117,1056,171,1152,197.3C1248,224,1344,224,1392,224L1440,224L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"></path>
            </svg>
          </div>
        </div>

        {/* Content Section */}
        <div className="px-6 lg:px-8 pb-8 pt-0 bg-white">
          
          {/* Mode Toggle (Login vs Register) */}
          <div className="flex justify-center mb-6 border-b border-gray-200">
            <button
              onClick={() => { setMode('login'); setErrorLine(''); setLoginPin(''); }}
              className={`flex-1 pb-3 text-center font-medium transition-colors ${mode === 'login' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-gray-400 font-normal hover:text-gray-600'}`}
            >
              Login
            </button>
            <button
              onClick={() => { setMode('register'); setErrorLine(''); }}
              className={`flex-1 pb-3 text-center font-medium transition-colors ${mode === 'register' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-gray-400 font-normal hover:text-gray-600'}`}
            >
              Register
            </button>
          </div>

          {errorLine && (
            <div className="text-red-500 text-sm text-center mb-4 font-medium animate-pulse">
              {errorLine}
            </div>
          )}

          {mode === 'register' ? (
            <form onSubmit={handleRegister} className="flex flex-col space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Username</label>
                <input 
                  type="text" 
                  value={username} onChange={e => setUsername(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                  placeholder="Enter your name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Registered Email ID</label>
                <input 
                  type="email" 
                  value={email} onChange={e => setEmail(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                  placeholder="you@example.com"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Mobile Number</label>
                <input 
                  type="tel" 
                  value={mobile} onChange={e => setMobile(e.target.value.replace(/[^0-9]/g, ''))}
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all bg-white text-gray-900 placeholder:text-gray-400"
                  placeholder="10-digit number"
                  maxLength={15}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Set 4-Digit PIN</label>
                <input 
                  type="password" 
                  inputMode="numeric"
                  maxLength={4}
                  value={registerPin} onChange={e => setRegisterPin(e.target.value.replace(/[^0-9]/g, ''))}
                  className="w-full px-4 py-3 text-center tracking-[1em] text-lg rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all bg-white text-gray-900"
                  placeholder="****"
                />
              </div>
              <button 
                type="submit"
                className="mt-2 w-full bg-[#4b55c6] text-white font-semibold py-3 rounded-lg hover:bg-[#3d45aa] hover:shadow-lg transition-all active:scale-95"
              >
                Create Account
              </button>
            </form>
          ) : mode === 'forgot' ? (
            <form onSubmit={handleForgotPin} className="flex flex-col space-y-4 pt-4">
              <div className="text-sm font-medium text-gray-800 text-center mb-2 px-4">
                Enter your registered Email ID to receive a secure 15-minute temporary MPIN via email.
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Registered Email ID</label>
                <input 
                  type="email" 
                  value={forgotEmail} onChange={e => setForgotEmail(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                  placeholder="you@example.com"
                />
              </div>
              <button 
                type="submit"
                className="mt-6 w-full bg-[#4b55c6] text-white font-semibold py-3 rounded-lg hover:bg-[#3d45aa] hover:shadow-lg transition-all active:scale-95"
              >
                Send Reset MPIN
              </button>
              <button 
                type="button"
                onClick={() => { setMode('login'); setErrorLine(''); }}
                className="mt-2 w-full text-gray-500 text-sm font-medium py-3 hover:text-gray-800 transition-colors"
              >
                Back to Login
              </button>
            </form>
          ) : (
            <div className="flex flex-col items-center">
              
              {/* Email Input for Login */}
              <div className="w-full mb-6 relative">
                <input 
                  type="email" 
                  value={loginEmail} 
                  onChange={e => { setLoginEmail(e.target.value); setErrorLine(''); }}
                  className="w-full px-4 py-3 rounded-lg border border-gray-200 bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1a73e8] transition-all text-center text-gray-700 font-medium"
                  placeholder="Enter Registered Email ID"
                />
              </div>

              <div className="text-sm font-semibold text-gray-500 mb-4 tracking-wide">Enter 4-Digit MPIN</div>
              {/* PIN Display */}
              <div className="flex items-center justify-center space-x-6 w-full bg-gray-50 rounded-xl py-4 mb-6 border border-gray-100 h-16">
                {[1, 2, 3, 4].map((i) => (
                  <div 
                    key={i} 
                    className={`w-3 h-3 rounded-full transition-all duration-300 ${loginPin.length >= i ? 'bg-[#4b55c6] scale-125' : 'bg-gray-300'}`}
                  ></div>
                ))}
              </div>

              {/* Keypad */}
              <div className="grid grid-cols-3 gap-y-3 sm:gap-y-4 gap-x-4 sm:gap-x-8 w-full px-1 sm:px-2">
                 {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
                   <button
                     key={num}
                     onClick={() => handleKeyPress(num.toString())}
                     className="text-2xl font-medium text-gray-700 h-14 rounded-full active:bg-gray-200 hover:bg-gray-100 flex items-center justify-center transition-colors"
                   >
                     {num}
                   </button>
                 ))}
                 <button
                     onClick={() => handleKeyPress('clear')}
                     className="text-sm font-bold text-gray-500 h-14 rounded-full active:bg-gray-200 hover:bg-gray-100 flex items-center justify-center transition-colors uppercase tracking-wider"
                   >
                     Clear
                 </button>
                 <button
                     onClick={() => handleKeyPress('0')}
                     className="text-2xl font-medium text-gray-700 h-14 rounded-full active:bg-gray-200 hover:bg-gray-100 flex items-center justify-center transition-colors"
                   >
                     0
                 </button>
                 <button
                     onClick={() => handleKeyPress('delete')}
                     className="text-sm font-bold text-gray-500 h-14 rounded-full active:bg-gray-200 hover:bg-gray-100 flex items-center justify-center transition-colors"
                   >
                     {/* Backspace Icon */}
                     <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
                       <path strokeLinecap="round" strokeLinejoin="round" d="M12 9.75L14.25 12m0 0l2.25 2.25M14.25 12l2.25-2.25M14.25 12L12 14.25m-2.58 4.92l-6.375-6.375a1.125 1.125 0 010-1.59L9.42 4.83c.211-.211.498-.33.796-.33H19.5a2.25 2.25 0 012.25 2.25v10.5a2.25 2.25 0 01-2.25 2.25h-9.284c-.298 0-.585-.119-.796-.33z" />
                     </svg>
                 </button>
              </div>
              
              {/* Forgot MPIN link */}
              <div className="mt-8">
                <button 
                  onClick={() => { setMode('forgot'); setErrorLine(''); setForgotEmail(''); }} 
                  className="text-sm text-indigo-600 font-medium hover:text-indigo-800 transition-colors"
                >
                  Forgot your MPIN?
                </button>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
