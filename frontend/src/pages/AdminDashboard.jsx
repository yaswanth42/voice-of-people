import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_BASE_URL } from '../config';
import { BarChart, Users, CheckCircle, Clock, Trash2, ShieldAlert } from 'lucide-react';

const AdminDashboard = () => {
  const [complaints, setComplaints] = useState([]);
  const [stats, setStats] = useState({
    total: 0, resolved: 0, pending: 0, inProgress: 0, resolutionRate: 0
  });

  const token = localStorage.getItem('token');

  useEffect(() => {
    fetchComplaints();
  }, []);

  const fetchComplaints = async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/complaints`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = res.data;
      setComplaints(data);
      
      const resolved = data.filter(c => c.status === 'Resolved').length;
      const pending = data.filter(c => c.status === 'Pending').length;
      const inProgress = data.filter(c => c.status === 'In Progress').length;
      
      setStats({
        total: data.length,
        resolved,
        pending,
        inProgress,
        resolutionRate: data.length ? Math.round((resolved / data.length) * 100) : 0
      });

    } catch (err) {
      console.error(err);
    }
  };

  const deleteComplaint = async (id) => {
    if (!window.confirm('Are you sure you want to delete this complaint?')) return;
    try {
      await axios.delete(`${API_BASE_URL}/complaints/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchComplaints();
    } catch (err) {
      alert('Failed to delete complaint');
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await axios.put(`${API_BASE_URL}/complaints/${id}/status`, 
        { status, notes: `Status updated to ${status} by Admin` },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchComplaints();
    } catch (err) {
      alert('Failed to update status');
    }
  };

  const assignDepartment = async (id, department) => {
    try {
      await axios.put(`${API_BASE_URL}/complaints/${id}/assign`, 
        { department },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchComplaints();
    } catch (err) {
      alert('Failed to assign department');
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12 animate-in fade-in duration-500">
      <div className="glass-panel p-8 flex justify-between items-center bg-gradient-to-r from-indigo-900/40 to-transparent">
        <div>
          <h2 className="text-3xl font-bold text-white tracking-tight">Global Command Center</h2>
          <p className="text-indigo-200 mt-2">Platform analytics and root access to all civic grievances.</p>
        </div>
        <div className="p-4 bg-indigo-500/20 rounded-2xl border border-indigo-500/30">
          <ShieldAlert className="w-8 h-8 text-indigo-400" />
        </div>
      </div>

      {/* Analytics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Total Complaints', value: stats.total, icon: BarChart, color: 'text-indigo-400', bg: 'bg-indigo-500/10' },
          { label: 'Resolution Rate', value: `${stats.resolutionRate}%`, icon: CheckCircle, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
          { label: 'In Progress', value: stats.inProgress, icon: Clock, color: 'text-amber-400', bg: 'bg-amber-500/10' },
          { label: 'Pending Triage', value: stats.pending, icon: Users, color: 'text-rose-400', bg: 'bg-rose-500/10' },
        ].map((stat, i) => (
          <div key={i} className="glass-panel p-6 animate-in fade-in slide-in-from-bottom-4" style={{ animationDelay: `${i * 100}ms` }}>
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-semibold text-slate-400 uppercase tracking-wider">{stat.label}</p>
                <h3 className="text-4xl font-bold text-white mt-2">{stat.value}</h3>
              </div>
              <div className={`p-3 rounded-xl ${stat.bg}`}><stat.icon className={`w-6 h-6 ${stat.color}`} /></div>
            </div>
          </div>
        ))}
      </div>

      {/* Master List */}
      <div className="glass-panel overflow-hidden animate-in fade-in slide-in-from-bottom-8">
        <div className="p-6 border-b border-white/10 bg-black/20">
          <h3 className="text-xl font-semibold text-white">All Grievances Register</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-white/5 text-xs uppercase tracking-widest text-slate-400 border-b border-white/10">
                <th className="px-6 py-4 font-semibold">Issue Details</th>
                <th className="px-6 py-4 font-semibold">AI Category</th>
                <th className="px-6 py-4 font-semibold">Department Route</th>
                <th className="px-6 py-4 font-semibold">Priority Level</th>
                <th className="px-6 py-4 font-semibold">Current Status</th>
                <th className="px-6 py-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="text-sm text-slate-300 divide-y divide-white/5">
              {complaints.map(c => (
                <tr key={c._id} className="hover:bg-white/[0.02] transition-colors group">
                  <td className="px-6 py-5">
                    <p className="font-semibold text-white text-base mb-1">{c.title}</p>
                    <p className="text-xs text-slate-500 truncate max-w-[250px]">{c.description}</p>
                  </td>
                  <td className="px-6 py-5">
                    <span className="bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 px-3 py-1 rounded-md text-[11px] font-bold tracking-wider uppercase">
                      {c.category}
                    </span>
                  </td>
                  <td className="px-6 py-5">
                    <select 
                      className="bg-black/50 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-slate-300 focus:outline-none focus:border-indigo-500 transition-colors cursor-pointer"
                      value={c.assignedDepartment || ''}
                      onChange={(e) => assignDepartment(c._id, e.target.value)}
                    >
                      <option value="">Unassigned</option>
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
                  </td>
                  <td className="px-6 py-5">
                    <span className={`px-3 py-1 rounded-md text-[11px] font-bold tracking-wider uppercase border ${
                      c.priority === 'Critical' ? 'bg-rose-500/10 text-rose-400 border-rose-500/20' : 
                      c.priority === 'High' ? 'bg-orange-500/10 text-orange-400 border-orange-500/20' :
                      'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                    }`}>
                      {c.priority}
                    </span>
                  </td>
                  <td className="px-6 py-5">
                    <select 
                      className={`bg-black/50 border border-white/10 rounded-lg px-3 py-1.5 text-xs font-semibold focus:outline-none transition-colors cursor-pointer ${
                        c.status === 'Resolved' ? 'text-emerald-400 border-emerald-500/30' : 
                        c.status === 'In Progress' ? 'text-amber-400 border-amber-500/30' : 'text-slate-300'
                      }`}
                      value={c.status}
                      onChange={(e) => updateStatus(c._id, e.target.value)}
                    >
                      <option value="Pending">Pending</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Resolved">Resolved</option>
                    </select>
                  </td>
                  <td className="px-6 py-5 text-right">
                    <button 
                      onClick={() => deleteComplaint(c._id)}
                      className="p-2 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
                      title="Delete Complaint"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </td>
                </tr>
              ))}
              {complaints.length === 0 && (
                <tr>
                  <td colSpan="6" className="px-6 py-12 text-center text-slate-500 font-medium">No complaints registered in the system.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
