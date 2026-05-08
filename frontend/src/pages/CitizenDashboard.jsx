import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { io } from 'socket.io-client';
import { API_BASE_URL, SOCKET_URL } from '../config';
import { Clock, CheckCircle2, AlertCircle, Plus, MessageSquare, MapPin } from 'lucide-react';
import ChatAssistant from '../components/ChatAssistant';

const CitizenDashboard = () => {
  const [complaints, setComplaints] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [formData, setFormData] = useState({ title: '', description: '', location: '' });
  
  const user = JSON.parse(localStorage.getItem('user'));
  const token = localStorage.getItem('token');

  useEffect(() => {
    fetchComplaints();
    
    // Setup Socket
    const socket = io(SOCKET_URL);
    socket.emit('joinRoom', user.id);
    
    socket.on('statusUpdated', (updatedComplaint) => {
      setComplaints(prev => prev.map(c => c._id === updatedComplaint._id ? updatedComplaint : c));
    });

    return () => socket.disconnect();
  }, [user.id]);

  const fetchComplaints = async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/complaints`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setComplaints(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(`${API_BASE_URL}/complaints`, formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setComplaints([res.data, ...complaints]);
      setShowForm(false);
      setFormData({ title: '', description: '', location: '' });
    } catch (err) {
      alert('Error submitting complaint');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Resolved': return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20 shadow-[0_0_10px_rgba(16,185,129,0.2)]';
      case 'In Progress': return 'text-amber-400 bg-amber-500/10 border-amber-500/20 shadow-[0_0_10px_rgba(245,158,11,0.2)]';
      default: return 'text-slate-300 bg-slate-500/10 border-slate-500/20 shadow-[0_0_10px_rgba(100,116,139,0.2)]';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Resolved': return <CheckCircle2 className="w-4 h-4" />;
      case 'In Progress': return <Clock className="w-4 h-4" />;
      default: return <AlertCircle className="w-4 h-4" />;
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-12 animate-in fade-in duration-500">
      
      {/* Header Panel */}
      <div className="glass-panel p-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h2 className="text-3xl font-bold text-white tracking-tight">Your Dashboard</h2>
          <p className="text-slate-400 mt-2">Track your reports and engage with city departments.</p>
        </div>
        <div className="flex flex-wrap gap-4 w-full md:w-auto">
          <button 
            onClick={() => setShowChat(true)}
            className="btn-secondary flex-1 md:flex-none flex items-center justify-center gap-2"
          >
            <MessageSquare className="w-4 h-4 text-indigo-400" />
            <span>AI Assistant</span>
          </button>
          <button 
            onClick={() => setShowForm(!showForm)}
            className="btn-primary flex-1 md:flex-none flex items-center justify-center gap-2"
          >
            <Plus className="w-5 h-5" />
            <span>New Report</span>
          </button>
        </div>
      </div>

      {/* Report Form */}
      {showForm && (
        <div className="glass-panel p-8 animate-in slide-in-from-top-4 fade-in">
          <div className="mb-6 border-b border-white/5 pb-4">
            <h3 className="text-xl font-semibold text-white">File a New Grievance</h3>
            <p className="text-sm text-slate-400">Provide details so our AI can route it correctly.</p>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-300">Issue Title</label>
                <input 
                  type="text" 
                  className="input-field" 
                  value={formData.title}
                  onChange={e => setFormData({...formData, title: e.target.value})}
                  required
                  placeholder="e.g. Broken street light on 5th Ave"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-300">Location</label>
                <input 
                  type="text" 
                  className="input-field" 
                  value={formData.location}
                  onChange={e => setFormData({...formData, location: e.target.value})}
                  required
                  placeholder="e.g. Downtown Park"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-300">Detailed Description</label>
              <textarea 
                className="input-field min-h-[120px] resize-y" 
                value={formData.description}
                onChange={e => setFormData({...formData, description: e.target.value})}
                required
                placeholder="Please describe the issue in detail..."
              />
            </div>
            <div className="flex justify-end gap-4 pt-4 border-t border-white/5">
              <button type="button" onClick={() => setShowForm(false)} className="btn-secondary px-6">Cancel</button>
              <button type="submit" className="btn-primary px-8">Submit Report</button>
            </div>
          </form>
        </div>
      )}

      {/* Reports List */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-white px-2">Recent Reports</h3>
        
        {complaints.length === 0 ? (
          <div className="glass-panel text-center py-16">
            <div className="w-16 h-16 mx-auto bg-white/5 rounded-full flex items-center justify-center mb-4">
              <CheckCircle2 className="w-8 h-8 text-slate-500" />
            </div>
            <h4 className="text-white font-medium mb-1">No reports yet</h4>
            <p className="text-slate-400 text-sm">You haven't filed any grievances.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {complaints.map((complaint, i) => (
              <div 
                key={complaint._id} 
                className="glass-panel p-6 hover:border-indigo-500/30 transition-all hover:-translate-y-1 duration-300 flex flex-col animate-in fade-in slide-in-from-bottom-4"
                style={{ animationDelay: `${i * 100}ms` }}
              >
                <div className="flex justify-between items-start mb-4">
                  <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-semibold tracking-wide ${getStatusColor(complaint.status)}`}>
                    {getStatusIcon(complaint.status)}
                    {complaint.status.toUpperCase()}
                  </div>
                  <span className="text-xs text-slate-500 font-medium">
                    {new Date(complaint.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                  </span>
                </div>
                
                <h4 className="text-xl font-semibold text-white mb-2 leading-tight">{complaint.title}</h4>
                <p className="text-sm text-slate-400 flex-1 line-clamp-3 mb-6 leading-relaxed">
                  {complaint.description}
                </p>
                
                <div className="mt-auto pt-4 border-t border-white/5 space-y-3">
                  <div className="flex items-center gap-2 text-sm text-slate-300">
                    <MapPin className="w-4 h-4 text-indigo-400 shrink-0" />
                    <span className="truncate">{complaint.location}</span>
                  </div>
                  <div className="flex gap-2">
                    <span className="bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 px-2.5 py-1 rounded-md text-[10px] font-bold tracking-wider uppercase">
                      {complaint.category || 'Categorizing...'}
                    </span>
                    <span className={`px-2.5 py-1 rounded-md text-[10px] font-bold tracking-wider uppercase border ${
                      complaint.priority === 'Critical' ? 'bg-rose-500/10 text-rose-400 border-rose-500/20' : 
                      complaint.priority === 'High' ? 'bg-orange-500/10 text-orange-400 border-orange-500/20' :
                      'bg-slate-500/10 text-slate-300 border-slate-500/20'
                    }`}>
                      {complaint.priority || 'Detecting...'}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showChat && <ChatAssistant onClose={() => setShowChat(false)} onComplaintCreated={(c) => setComplaints([c, ...complaints])} />}
    </div>
  );
};

export default CitizenDashboard;
