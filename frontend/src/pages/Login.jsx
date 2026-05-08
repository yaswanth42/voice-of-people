import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API_BASE_URL } from '../config';
import { ShieldCheck, ArrowRight, Activity, Building, Users } from 'lucide-react';

const Login = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({ name: '', email: '', password: '', role: 'Citizen', departmentName: '' });
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const endpoint = isLogin ? '/auth/login' : '/auth/register';
      const res = await axios.post(`${API_BASE_URL}${endpoint}`, formData);
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      
      const role = res.data.user.role;
      if (role === 'Citizen') navigate('/citizen');
      else if (role === 'Admin') navigate('/admin');
      else navigate('/department');
    } catch (err) {
      alert(err.response?.data?.error || 'An error occurred');
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-6xl h-full min-h-[85vh] glass-panel flex flex-col lg:flex-row overflow-hidden border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.5)]">
        
        {/* Left Side - Animated Branding */}
        <div className="hidden lg:flex w-1/2 relative bg-indigo-600/10 items-center justify-center p-12 overflow-hidden border-r border-white/5">
          {/* Decorative Orbs */}
          <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-indigo-500/30 rounded-full blur-[100px] animate-pulse"></div>
          <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-emerald-500/20 rounded-full blur-[100px] animate-pulse delay-1000"></div>
          
          <div className="relative z-10 flex flex-col items-start w-full max-w-md">
            <div className="w-16 h-16 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center border border-white/20 mb-8 shadow-2xl">
              <ShieldCheck className="w-8 h-8 text-indigo-400" />
            </div>
            <h1 className="text-4xl lg:text-5xl font-bold text-white mb-6 leading-tight font-outfit">
              Empowering the <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-400">Voice</span> of the People.
            </h1>
            <p className="text-lg text-slate-300 mb-12">
              A next-generation, AI-powered platform for smart grievance redressal and seamless civic engagement.
            </p>
            
            <div className="grid grid-cols-1 gap-6 w-full">
              <div className="flex items-center gap-4 bg-white/5 p-4 rounded-xl border border-white/5">
                <div className="p-3 bg-indigo-500/20 rounded-lg text-indigo-400"><Activity size={20} /></div>
                <div>
                  <h4 className="text-sm font-semibold text-white">Real-time Tracking</h4>
                  <p className="text-xs text-slate-400">Monitor issue resolution instantly</p>
                </div>
              </div>
              <div className="flex items-center gap-4 bg-white/5 p-4 rounded-xl border border-white/5">
                <div className="p-3 bg-cyan-500/20 rounded-lg text-cyan-400"><Building size={20} /></div>
                <div>
                  <h4 className="text-sm font-semibold text-white">Smart Routing</h4>
                  <p className="text-xs text-slate-400">AI-driven department assignment</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side - Login Form */}
        <div className="w-full lg:w-1/2 p-8 sm:p-16 flex flex-col justify-center relative bg-[#0a0a0f]">
          <div className="w-full max-w-md mx-auto relative z-10">
            <div className="text-center lg:text-left mb-10">
              <h2 className="text-3xl font-bold text-white tracking-tight mb-2">
                {isLogin ? 'Welcome back' : 'Create an account'}
              </h2>
              <p className="text-sm text-slate-400">
                {isLogin ? 'Enter your credentials to access your dashboard' : 'Join the platform to make a difference'}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {!isLogin && (
                <div className="space-y-1.5 animate-in fade-in slide-in-from-bottom-2">
                  <label className="text-sm font-medium text-slate-300">Full Name</label>
                  <input 
                    type="text" 
                    className="input-field" 
                    placeholder="John Doe"
                    value={formData.name}
                    onChange={e => setFormData({...formData, name: e.target.value})}
                    required
                  />
                </div>
              )}
              
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-300">Email Address</label>
                <input 
                  type="email" 
                  className="input-field" 
                  placeholder="name@example.com"
                  value={formData.email}
                  onChange={e => setFormData({...formData, email: e.target.value})}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-300">Password</label>
                <input 
                  type="password" 
                  className="input-field" 
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={e => setFormData({...formData, password: e.target.value})}
                  required
                />
              </div>

              {!isLogin && (
                <div className="space-y-1.5 animate-in fade-in slide-in-from-bottom-2">
                  <label className="text-sm font-medium text-slate-300">Account Type</label>
                  <select 
                    className="input-field bg-[#0a0a0f]"
                    value={formData.role}
                    onChange={e => setFormData({...formData, role: e.target.value})}
                  >
                    <option value="Citizen">Citizen</option>
                    <option value="Department">Department Officer</option>
                    <option value="Admin">Admin</option>
                  </select>
                </div>
              )}

              {!isLogin && formData.role === 'Department' && (
                <div className="space-y-1.5 animate-in fade-in slide-in-from-bottom-2">
                  <label className="text-sm font-medium text-slate-300">Department Name</label>
                  <select 
                    className="input-field bg-[#0a0a0f]"
                    value={formData.departmentName}
                    onChange={e => setFormData({...formData, departmentName: e.target.value})}
                    required
                  >
                    <option value="">Select Department...</option>
                    <option value="Transportation & Roads">Transportation & Roads</option>
                    <option value="Water Supply">Water Supply</option>
                    <option value="Power & Electricity">Power & Electricity</option>
                    <option value="Waste & Sanitation">Waste & Sanitation</option>
                    <option value="Public Safety">Public Safety</option>
                    <option value="Health Services">Health Services</option>
                    <option value="Parks & Recreation">Parks & Recreation</option>
                    <option value="Education">Education</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              )}

              <button 
                type="submit" 
                disabled={isLoading}
                className="btn-primary w-full mt-8 flex items-center justify-center gap-2 py-3.5 text-base"
              >
                {isLoading ? (
                  <span className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></span>
                ) : (
                  <>
                    {isLogin ? 'Sign In' : 'Sign Up'}
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            <div className="mt-8 text-center">
              <button 
                onClick={() => setIsLogin(!isLogin)}
                className="text-slate-400 hover:text-indigo-400 text-sm font-medium transition-colors"
              >
                {isLogin ? "Don't have an account? " : "Already have an account? "}
                <span className="text-white hover:text-indigo-300 transition-colors">
                  {isLogin ? "Sign up now" : "Sign in"}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
