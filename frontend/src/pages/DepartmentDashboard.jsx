import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { io } from 'socket.io-client';
import { API_BASE_URL, SOCKET_URL } from '../config';
import { Clock, CheckCircle2, AlertCircle, Briefcase, MapPin, Calendar, User as UserIcon } from 'lucide-react';

const DepartmentDashboard = () => {
  const [complaints, setComplaints] = useState([]);
  const user = JSON.parse(localStorage.getItem('user'));
  const token = localStorage.getItem('token');

  useEffect(() => {
    fetchComplaints();
    
    const socket = io(SOCKET_URL);
    socket.on('newComplaint', (complaint) => {
      if (complaint.assignedDepartment === user.departmentName) {
        setComplaints(prev => [complaint, ...prev]);
      }
    });

    return () => socket.disconnect();
  }, [user.departmentName]);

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

  const updateStatus = async (id, newStatus) => {
    try {
      const res = await axios.put(`${API_BASE_URL}/complaints/${id}/status`, 
        { status: newStatus, notes: `Status updated to ${newStatus} by ${user.name}` },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setComplaints(prev => prev.map(c => c._id === id ? res.data : c));
    } catch (err) {
      alert('Failed to update status');
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'Critical': return 'text-rose-400 bg-rose-500/10 border-rose-500/20';
      case 'High': return 'text-orange-400 bg-orange-500/10 border-orange-500/20';
      case 'Medium': return 'text-amber-400 bg-amber-500/10 border-amber-500/20';
      default: return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12 animate-in fade-in duration-500">
      <div className="glass-panel p-8 flex justify-between items-center bg-gradient-to-r from-indigo-900/40 to-transparent">
        <div>
          <h2 className="text-3xl font-bold text-white tracking-tight">{user.departmentName} Workspace</h2>
          <p className="text-indigo-200 mt-2">Manage and resolve civic grievances assigned to your department.</p>
        </div>
        <div className="p-4 bg-indigo-500/20 rounded-2xl border border-indigo-500/30">
          <Briefcase className="w-8 h-8 text-indigo-400" />
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {complaints.length === 0 && (
          <div className="col-span-full text-center py-20 glass-panel">
            <div className="w-20 h-20 mx-auto bg-white/5 rounded-full flex items-center justify-center mb-6">
              <CheckCircle2 className="w-10 h-10 text-slate-500" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Inbox Zero</h3>
            <p className="text-slate-400">No complaints currently assigned to {user.departmentName}.</p>
          </div>
        )}
        
        {complaints.map((complaint, i) => (
          <div 
            key={complaint._id} 
            className="glass-panel flex flex-col h-full hover:shadow-[0_0_30px_rgba(79,70,229,0.15)] transition-all hover:-translate-y-1 duration-300 animate-in fade-in slide-in-from-bottom-4"
            style={{ animationDelay: `${i * 50}ms` }}
          >
            <div className="p-6 flex-1 flex flex-col">
              <div className="flex justify-between items-start mb-4">
                <span className={`px-2.5 py-1 rounded-md text-[10px] font-bold tracking-wider uppercase border ${getPriorityColor(complaint.priority)}`}>
                  {complaint.priority} Priority
                </span>
                <span className={`text-[11px] font-bold tracking-wider uppercase ${
                  complaint.status === 'Resolved' ? 'text-emerald-400' : 
                  complaint.status === 'In Progress' ? 'text-amber-400' : 'text-slate-400'
                }`}>
                  {complaint.status}
                </span>
              </div>
              
              <h4 className="text-xl font-semibold text-white mb-3 leading-snug">{complaint.title}</h4>
              <p className="text-sm text-slate-400 flex-1 line-clamp-4 leading-relaxed mb-6">{complaint.description}</p>
              
              <div className="mt-auto space-y-2.5 pt-4 border-t border-white/5">
                <div className="flex items-center gap-3 text-sm text-slate-300">
                  <MapPin className="w-4 h-4 text-indigo-400/70" />
                  <span className="truncate">{complaint.location}</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-slate-300">
                  <UserIcon className="w-4 h-4 text-indigo-400/70" />
                  <span className="truncate">{complaint.citizenId?.name || 'Citizen'}</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-slate-300">
                  <Calendar className="w-4 h-4 text-indigo-400/70" />
                  <span>{new Date(complaint.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}</span>
                </div>
              </div>
            </div>
            
            <div className="p-5 border-t border-white/5 bg-black/20">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">Update Status</label>
              <div className="flex gap-2">
                <button 
                  onClick={() => updateStatus(complaint._id, 'Pending')}
                  className={`flex-1 py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition-colors border ${
                    complaint.status === 'Pending' ? 'bg-slate-700 border-slate-500 text-white shadow-inner' : 'bg-black/30 border-white/5 text-slate-400 hover:bg-white/5'
                  }`}
                >
                  Pending
                </button>
                <button 
                  onClick={() => updateStatus(complaint._id, 'In Progress')}
                  className={`flex-1 py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition-colors border ${
                    complaint.status === 'In Progress' ? 'bg-amber-500/20 border-amber-500/50 text-amber-400 shadow-inner' : 'bg-black/30 border-white/5 text-slate-400 hover:bg-white/5'
                  }`}
                >
                  Progress
                </button>
                <button 
                  onClick={() => updateStatus(complaint._id, 'Resolved')}
                  className={`flex-1 py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition-colors border ${
                    complaint.status === 'Resolved' ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-400 shadow-inner' : 'bg-black/30 border-white/5 text-slate-400 hover:bg-white/5'
                  }`}
                >
                  Resolve
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default DepartmentDashboard;
