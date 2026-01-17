import React, { useState, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import WavyLoader from './components/WavyLoader';

const Activation = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [code, setCode] = useState(['', '', '', '', '', '']);
  const [email, setEmail] = useState(location.state?.email || '');
  const [isLoading, setIsLoading] = useState(false);
  const inputs = useRef([]);

  const handleChange = (value, index) => {
    if (isNaN(value)) return;

    const newCode = [...code];
    newCode[index] = value;
    setCode(newCode);

    // Auto-focus next input
    if (value && index < 5) {
      inputs.current[index + 1].focus();
    }
  };

  const handleKeyDown = (e, index) => {
    // Handle backspace to focus previous
    if (e.key === 'Backspace' && !code[index] && index > 0) {
      inputs.current[index - 1].focus();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const fullCode = code.join('');
    
    setIsLoading(true);
    try {
      const response = await fetch(' https://maths-app-backend.onrender.com/api/auth/verify-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, code: fullCode }),
      });
      const data = await response.json();

      if (response.ok) {
        alert('Account verified successfully! Please login.');
        navigate('/login');
      } else {
        alert(data.message || 'Verification failed');
      }
    } catch (error) {
      console.error('Verification Error:', error);
      alert('An error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    if (!email) {
      alert('Please enter your email address first.');
      return;
    }
    
    setIsLoading(true);
    try {
      const response = await fetch(' https://maths-app-backend.onrender.com/api/auth/resend-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await response.json();
      alert(data.message || 'Failed to resend code');
    } catch (error) {
      console.error('Resend Error:', error);
      alert('An error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
      {isLoading && <WavyLoader />}
      <div className="max-w-md w-full bg-white rounded-xl shadow-xl p-8 border border-slate-100 text-center">
        <div className="text-5xl mb-4">🔐</div>
        <h2 className="text-3xl font-bold text-slate-800 mb-2">Account Activation</h2>
        <p className="text-slate-500 mb-8">Enter the 6-digit code sent to your email.</p>

        <form onSubmit={handleSubmit}>
          <div className="mb-6">
            <input
              type="email"
              placeholder="Confirm your email"
              className="w-full px-4 py-2 rounded-lg border border-slate-300 text-center"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="flex justify-center gap-2 mb-8">
            {code.map((digit, index) => (
              <input
                key={index}
                ref={(el) => (inputs.current[index] = el)}
                type="text"
                maxLength="1"
                className="w-12 h-14 text-center text-2xl font-bold border-2 border-slate-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all"
                value={digit}
                onChange={(e) => handleChange(e.target.value, index)}
                onKeyDown={(e) => handleKeyDown(e, index)}
              />
            ))}
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className={`w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg transition-colors shadow-md ${isLoading ? 'opacity-70 cursor-not-allowed' : ''}`}
          >
            {isLoading ? 'Verifying...' : 'Activate Account'}
          </button>
        </form>

        <p className="mt-6 text-sm text-slate-500">
          Didn't receive a code?{' '}
          <button 
            onClick={handleResend}
            className="text-blue-600 font-bold hover:underline bg-transparent border-none cursor-pointer"
          >
            Resend
          </button>
        </p>
      </div>
    </div>
  );
};

export default Activation;