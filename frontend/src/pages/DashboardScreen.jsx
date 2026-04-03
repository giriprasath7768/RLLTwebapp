import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';

export default function DashboardScreen() {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [stickerData, setStickerData] = useState([]);
  const [loading, setLoading] = useState(true);

  // Auth protection for Super Admin
  useEffect(() => {
    const role = localStorage.getItem('role');
    if (role !== 'superadmin') {
       navigate('/auth', { replace: true });
    }
  }, [navigate]);

  useEffect(() => {
    Promise.all([
      fetch('/api/users/').then(res => res.json()),
      fetch('/api/stickers/').then(res => res.json())
    ])
    .then(([usersData, stickersData]) => {
      setUsers(Array.isArray(usersData) ? usersData : []);
      setStickerData(Array.isArray(stickersData) ? stickersData : []);
      setLoading(false);
    })
    .catch(err => {
      console.error("Dashboard fetch error", err);
      setLoading(false);
    });
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('role');
    navigate('/auth', { replace: true });
  };

  // Data Aggregations
  // Mdl distribution
  const mdlCounts = useMemo(() => {
    const counts = { '1': 0, '2': 0, '3':0, '4':0, '5':0 };
    stickerData.forEach(d => {
       if (counts[d.selected_mdl] !== undefined) {
          counts[d.selected_mdl]++;
       } else {
          counts[d.selected_mdl] = 1;
       }
    });
    return Object.entries(counts).map(([label, value]) => ({ label: `MDL ${label}`, value }));
  }, [stickerData]);

  // Facet distribution (Top 5)
  const fctCounts = useMemo(() => {
    const counts = {};
    stickerData.forEach(d => {
       counts[d.selected_fct] = (counts[d.selected_fct] || 0) + 1;
    });
    const sorted = Object.entries(counts).sort((a,b) => b[1] - a[1]).slice(0, 5);
    return sorted.map(([label, value]) => ({ label: `FCT ${label}`, value }));
  }, [stickerData]);

  const maxMdl = Math.max(...mdlCounts.map(m => m.value), 1);
  const maxFct = Math.max(...fctCounts.map(f => f.value), 1);

  // Map user names to their sticker selections
  const userList = useMemo(() => {
    return users.map(u => {
      const sticker = stickerData.find(s => s.user_id === u.id);
      return {
         ...u,
         mdl: sticker ? sticker.selected_mdl : '-',
         fct: sticker ? sticker.selected_fct : '-'
      };
    });
  }, [users, stickerData]);

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-[#F0F2F5] text-gray-500 font-bold text-lg animate-pulse">Loading Dashboard Data...</div>;
  }

  return (
    <div className="min-h-screen bg-[#F0F2F5] p-4 lg:p-8 font-sans">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-center bg-white p-6 rounded-2xl shadow-sm gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-white rounded-full flex items-center justify-center overflow-hidden border border-gray-100 shadow-sm relative">
              <img src="/rllt_logo.png" alt="RLLT Logo" className="w-[85%] h-[85%] object-contain" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800 tracking-tight">Super Admin Dashboard</h1>
              <p className="text-sm font-medium text-gray-500">Monitor unified user activities and selections</p>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto mt-4 md:mt-0">
             <button
               onClick={() => navigate('/main')}
               className="w-full sm:w-auto px-6 py-2.5 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-xl font-semibold shadow hover:shadow-lg hover:scale-[1.02] active:scale-[0.98] transition-all"
             >
               Go To Main Screen
             </button>
             <button
               onClick={handleLogout}
               className="w-full sm:w-auto px-6 py-2.5 bg-white border border-gray-200 text-gray-600 rounded-xl font-semibold hover:bg-gray-50 active:bg-gray-100 transition-colors shadow-sm"
             >
               Logout
             </button>
          </div>
        </div>

        {/* Stats Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
           <div className="bg-white p-8 rounded-2xl shadow-sm border-t-4 border-blue-500 flex flex-col items-center">
             <div className="text-6xl font-extrabold text-blue-600 tracking-tighter">{users.length}</div>
             <div className="text-sm font-bold text-gray-400 mt-2 tracking-widest uppercase">Registered Users</div>
           </div>
           
           <div className="bg-white p-8 rounded-2xl shadow-sm border-t-4 border-indigo-500 flex flex-col items-center">
             <div className="text-6xl font-extrabold text-indigo-600 tracking-tighter">{stickerData.length}</div>
             <div className="text-sm font-bold text-gray-400 mt-2 tracking-widest uppercase">Active Trackers</div>
           </div>

           <div className="bg-white p-8 rounded-2xl shadow-sm border-t-4 border-purple-500 flex flex-col items-center">
             <div className="text-6xl font-extrabold text-purple-600 tracking-tighter">{fctCounts[0]?.label || '-'}</div>
             <div className="text-sm font-bold text-gray-400 mt-2 tracking-widest uppercase">Top Selected Facet</div>
           </div>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
            <h2 className="text-xl font-extrabold text-gray-800 mb-6">Module (MDL) Distribution</h2>
            <div className="space-y-5">
               {mdlCounts.map((item, idx) => (
                 <div key={idx} className="flex items-center gap-4 group">
                   <div className="w-16 text-sm font-bold text-gray-600">{item.label}</div>
                   <div className="flex-1 h-7 bg-gray-100 rounded-full overflow-hidden shadow-inner p-1">
                     <div 
                       className="h-full bg-gradient-to-r from-blue-400 to-blue-500 rounded-full transition-all duration-1000 ease-out group-hover:from-blue-500 group-hover:to-blue-600" 
                       style={{ width: `${maxMdl === 0 ? 0 : (item.value / maxMdl) * 100}%` }}
                     ></div>
                   </div>
                   <div className="w-10 text-right text-base font-extrabold text-gray-800">{item.value}</div>
                 </div>
               ))}
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
            <h2 className="text-xl font-extrabold text-gray-800 mb-6">Top Facet (FCT) Selections</h2>
            <div className="space-y-5">
               {fctCounts.map((item, idx) => (
                 <div key={idx} className="flex items-center gap-4 group">
                   <div className="w-16 text-sm font-bold text-gray-600">{item.label}</div>
                   <div className="flex-1 h-7 bg-gray-100 rounded-full overflow-hidden shadow-inner p-1">
                     <div 
                       className="h-full bg-gradient-to-r from-purple-400 to-purple-500 rounded-full transition-all duration-1000 ease-out group-hover:from-purple-500 group-hover:to-purple-600" 
                       style={{ width: `${maxFct === 0 ? 0 : (item.value / maxFct) * 100}%` }}
                     ></div>
                   </div>
                   <div className="w-10 text-right text-base font-extrabold text-gray-800">{item.value}</div>
                 </div>
               ))}
               {fctCounts.length === 0 && <div className="text-sm text-gray-400 font-medium py-4">No facet data actively tracked yet.</div>}
            </div>
          </div>
        </div>

        {/* User Detailed List */}
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden flex flex-col border border-gray-100">
          <div className="p-6 border-b border-gray-100 bg-white">
             <h2 className="text-xl font-extrabold text-gray-800">User Activity Log</h2>
          </div>
          <div className="overflow-x-auto w-full">
             <table className="w-full min-w-[600px] text-left border-collapse">
               <thead>
                 <tr>
                    <th className="py-4 px-6 border-b border-gray-100 text-xs font-bold text-gray-400 uppercase tracking-widest bg-gray-50/50">Username</th>
                    <th className="py-4 px-6 border-b border-gray-100 text-xs font-bold text-gray-400 uppercase tracking-widest bg-gray-50/50">Email</th>
                    <th className="py-4 px-6 border-b border-gray-100 text-xs font-bold text-gray-400 uppercase tracking-widest bg-gray-50/50">Mobile</th>
                    <th className="py-4 px-6 border-b border-gray-100 text-xs font-bold text-gray-400 uppercase tracking-widest bg-gray-50/50 text-center">Module (MDL)</th>
                    <th className="py-4 px-6 border-b border-gray-100 text-xs font-bold text-gray-400 uppercase tracking-widest bg-gray-50/50 text-center">Facet (FCT)</th>
                 </tr>
               </thead>
               <tbody className="divide-y divide-gray-100">
                 {userList.map(user => (
                   <tr key={user.id} className="hover:bg-indigo-50/30 transition-colors">
                     <td className="py-4 px-6 text-sm font-bold text-gray-800">{user.username}</td>
                     <td className="py-4 px-6 text-sm font-medium text-gray-600">{user.email}</td>
                     <td className="py-4 px-6 text-sm font-medium text-gray-500">{user.mobile || '-'}</td>
                     <td className="py-4 px-6 text-sm">
                        <div className={`mx-auto w-16 text-center py-1 rounded-md font-bold ${user.mdl !== '-' ? 'bg-blue-100 text-blue-700' : 'text-gray-400'}`}>
                          {user.mdl !== '-' ? user.mdl : 'N/A'}
                        </div>
                     </td>
                     <td className="py-4 px-6 text-sm">
                        <div className={`mx-auto w-16 text-center py-1 rounded-md font-bold ${user.fct !== '-' ? 'bg-purple-100 text-purple-700' : 'text-gray-400'}`}>
                          {user.fct !== '-' ? user.fct : 'N/A'}
                        </div>
                     </td>
                   </tr>
                 ))}
                 {userList.length === 0 && (
                   <tr>
                     <td colSpan="5" className="py-12 text-center text-gray-400 font-medium text-base">No registered users found.</td>
                   </tr>
                 )}
               </tbody>
             </table>
          </div>
        </div>

      </div>
    </div>
  );
}
