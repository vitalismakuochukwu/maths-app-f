import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Settings from './Settings';
import { useProgress } from '../context/ProgressContext';
import WavyLoader from './WavyLoader';

const ParentDashboard = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  const { currentLevel, setCurrentLevel, stars, setStars } = useProgress();
  const [childAge, setChildAge] = useState(4);
  const [user, setUser] = useState(null);
  const [children, setChildren] = useState([]);
  const [addChildForm, setAddChildForm] = useState({ name: '', age: '' });
  
  // Edit Profile State
  const [isEditing, setIsEditing] = useState(false);
  const [isAddingChild, setIsAddingChild] = useState(false);
  const [isSwitchingProfile, setIsSwitchingProfile] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [editForm, setEditForm] = useState({
    fullName: '',
    gender: '',
    phone: '',
    nationality: '',
    state: '',
    dateOfBirth: ''
  });

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      const parsedUser = JSON.parse(storedUser);
      setUser(parsedUser);
      const userId = parsedUser.id || parsedUser._id;
      if (userId) {
        fetchLatestUserData(userId);
        fetchChildren(userId);
      }
    }
  }, []);

  const fetchChildren = async (parentId) => {
    try {
      const response = await fetch(`https://maths-app-backend.onrender.com/api/auth/children/${parentId}`);
      if (response.ok) {
        const data = await response.json();
        setChildren(data);
      }
    } catch (error) {
      console.error("Failed to fetch children", error);
    }
  };

  const getCurriculumName = (age) => {
    if (age <= 2) return "Baby Math Explorers 🍼";
    if (age <= 4) return "Little Math Wizards 🧙‍♂️";
    return "Junior Math Heroes 🦸";
  };

  const handleAddChild = async (e) => {
    e.preventDefault();
    
    // Check Plan Limits: Free plan allows only 1 child
    const currentPlan = user?.plan || 'free';
    if (currentPlan === 'free' && children.length >= 1) {
      alert("🔒 Upgrade to TinyMath Pro to add multiple child profiles!");
      setActiveTab('membership');
      return;
    }

    setIsAddingChild(true);
    
    // Artificial delay for "setting up classroom" feel (1.5s)
    await new Promise(resolve => setTimeout(resolve, 1500));

    try {
      const parentId = user?.id || user?._id || JSON.parse(localStorage.getItem('user'))?.id;
      if (!parentId) {
        alert("Parent profile not found. Please log in again.");
        return;
      }

      const response = await fetch('https://maths-app-backend.onrender.com/api/auth/add-child', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...addChildForm, age: parseInt(addChildForm.age), parentId: user.id || user._id }),
      });
      if (response.ok) {
        setAddChildForm({ name: '', age: '' });
        fetchChildren(user.id || user._id); // Refresh list
      }
    } catch (error) {
      console.error("Failed to add child", error);
    } finally {
      setIsAddingChild(false);
    }
  };

  const handleDeleteChild = async (childId) => {
    if (!window.confirm("Are you sure you want to delete this profile? This cannot be undone.")) return;

    try {
      const response = await fetch(`https://maths-app-backend.onrender.com/api/auth/child/${childId}`, {
        method: 'DELETE',
      });
      if (response.ok) {
        fetchChildren(user.id || user._id);
        // If the deleted child was active, clear it from local storage
        const activeChild = JSON.parse(localStorage.getItem('activeChild'));
        if (activeChild && (activeChild._id === childId || activeChild.id === childId)) {
          localStorage.removeItem('activeChild');
        }
      } else {
        alert("Failed to delete profile");
      }
    } catch (error) {
      console.error("Error deleting child:", error);
    }
  };

  const handlePlayAsChild = async (child) => {
    setIsSwitchingProfile(true);
    
    // Instant access - removed delay
    // await new Promise(resolve => setTimeout(resolve, 1500));

    // 1. Save active child to local storage so games can access it
    localStorage.setItem('activeChild', JSON.stringify(child));
    
    // 2. Update global state to match child's progress
    setCurrentLevel(1); // Always start from Level 1
    if (setStars) setStars(0); // Always start Score from 0

    // 3. Navigate to the Smart Math World (AdditionGame acts as the engine)
    // We redirect to /addition because that is where your "Smart World" logic lives
    navigate('/play/session');
    setIsSwitchingProfile(false);
  };

  const handleResetChildProgress = async (childId) => {
    if (!window.confirm("Are you sure you want to reset all progress for this child?")) return;
    
    try {
      await fetch('https://maths-app-backend.onrender.com/api/auth/update-child-progress', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          id: childId, 
          stars: 0, 
          currentLevel: 1,
          highScore: 0 
        }),
      });
      // Refresh children list
      const parentId = user?.id || user?._id;
      if (parentId) fetchChildren(parentId);
    } catch (error) {
      console.error("Failed to reset progress", error);
    }
  };

  const handleFactoryReset = async () => {
    if (!window.confirm("⚠️ DANGER: This will delete ALL child profiles and reset the entire dashboard. This cannot be undone. Are you sure?")) return;
    
    try {
      const deletePromises = children.map(child => 
        fetch(`https://maths-app-backend.onrender.com/api/auth/child/${child._id}`, {
          method: 'DELETE',
        })
      );
      
      await Promise.all(deletePromises);
      setChildren([]);
      localStorage.removeItem('activeChild');
      
      // Reset global progress state immediately so cards show 0
      setCurrentLevel(1);
      if (setStars) setStars(0);

      alert("System Reset Complete. All profiles deleted.");
    } catch (error) {
      console.error("Reset failed", error);
      alert("Failed to reset system.");
    }
  };

  const fetchLatestUserData = async (userId) => {
    try {
      const response = await fetch(`https://maths-app-backend.onrender.com/api/auth/user/${userId}`);
      if (response.ok) {
        const data = await response.json();
        setUser(data);
        // Update local storage to keep it in sync
        localStorage.setItem('user', JSON.stringify(data));
      }
    } catch (error) {
      console.error("Failed to fetch fresh user data", error);
    }
  };

  const handleEditClick = () => {
    setEditForm({
      fullName: user.fullName || '',
      gender: user.gender || '',
      phone: user.phone || '',
      nationality: user.nationality || '',
      state: user.state || '',
      dateOfBirth: user.dateOfBirth ? new Date(user.dateOfBirth).toISOString().split('T')[0] : ''
    });
    setIsEditing(true);
  };

  const handleSaveProfile = async () => {
    try {
      const response = await fetch('https://maths-app-backend.onrender.com/api/auth/update-profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...editForm, id: user.id || user._id }),
      });
      const data = await response.json();
      
      if (response.ok) {
        localStorage.setItem('user', JSON.stringify(data.user));
        setUser(data.user);
        setIsEditing(false);
        alert('Profile updated successfully!');
      } else {
        alert(data.message || 'Failed to update profile');
      }
    } catch (error) {
      console.error('Update Error:', error);
      alert('An error occurred while updating profile.');
    }
  };

  const handleUpgrade = () => {
    if (window.confirm("Confirm upgrade to TinyMath Pro ($9.99/mo)?")) {
      const updatedUser = { ...user, plan: 'pro' };
      setUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));
      alert("🎉 Welcome to TinyMath Pro! You can now add unlimited children.");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/register');
  };

  // Sidebar navigation items
  const menuItems = [
    { id: 'overview', label: 'Dashboard', icon: '📊' },
    { id: 'reports', label: 'Progress Reports', icon: '📈' },
    { id: 'profile', label: 'Child Profile', icon: '👶' },
    { id: 'parent-profile', label: 'Parent Profile', icon: '👤' },
    { id: 'membership', label: 'Membership', icon: '💳' },
    { id: 'settings', label: 'App Settings', icon: '⚙️' },
  ];

  return (
    <div className="flex min-h-screen bg-slate-50 font-sans">
      {isAddingChild && <WavyLoader />}
      {isSwitchingProfile && <WavyLoader />}
      
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 md:hidden backdrop-blur-sm"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 text-white flex flex-col shadow-2xl transition-transform duration-300 ease-in-out md:static md:translate-x-0 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="p-6 border-b border-slate-800 flex justify-between items-center">
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <span>👨‍👩‍👧</span> Parent Hub
          </h2>
          {/* Close button for mobile */}
          <button onClick={() => setIsSidebarOpen(false)} className="md:hidden text-slate-400 hover:text-white transition-colors">
            ✕
          </button>
        </div>
        
        <nav className="flex-1 p-4 space-y-2">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id);
                setIsSidebarOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 text-left ${
                activeTab === item.id
                  ? 'bg-blue-600 text-white shadow-lg translate-x-1'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <span className="text-xl">{item.icon}</span>
              <span className="font-medium">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-800">
          <button onClick={handleLogout} className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors px-4 py-2 w-full text-left">
            <span>🚪</span> Logout
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto h-screen">
        {/* Mobile Header */}
        <div className="md:hidden bg-slate-900 text-white p-4 flex justify-between items-center sticky top-0 z-30 shadow-md">
          <div className="flex items-center gap-3">
            <button onClick={() => setIsSidebarOpen(true)} className="text-2xl p-1 hover:bg-slate-800 rounded-lg transition-colors">
              ☰
            </button>
            <span className="font-bold text-lg">Parent Hub</span>
          </div>
          <div className="text-2xl">
            {menuItems.find(item => item.id === activeTab)?.icon}
          </div>
        </div>

        <div className="p-8 max-w-5xl mx-auto">
          {/* Content Switcher */}
          
          {activeTab === 'overview' && (
            <div className="space-y-8 animate-fade-in">
              <header className="mb-8">
                <h1 className="text-3xl font-bold text-slate-800">Welcome back, {user ? user.fullName.split(' ')[0] : 'Parent'}! 👋</h1>
                <p className="text-slate-500">Here's what's happening with your child's learning.</p>
              </header>

              {/* Stats Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                  <div className="text-slate-400 text-sm font-bold uppercase mb-2">Current Level</div>
                  <div className="text-4xl font-bold text-blue-600">Level {currentLevel}</div>
                  <div className="text-green-500 text-sm mt-2">↑ Top 10% of learners</div>
                </div>
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                  <div className="text-slate-400 text-sm font-bold uppercase mb-2">Total Stars</div>
                  <div className="text-4xl font-bold text-yellow-500">{stars} ⭐</div>
                  <div className="text-slate-400 text-sm mt-2">Keep it up!</div>
                </div>
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                  <div className="text-slate-400 text-sm font-bold uppercase mb-2">Time Played</div>
                  <div className="text-4xl font-bold text-purple-600">2h 15m</div>
                  <div className="text-slate-400 text-sm mt-2">This week</div>
                </div>
              </div>

              {/* Recent Activity */}
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                <h3 className="text-xl font-bold text-slate-800 mb-4">Recent Activity</h3>
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="flex items-center gap-4 p-3 hover:bg-slate-50 rounded-lg transition-colors">
                      <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold">
                        {i}
                      </div>
                      <div>
                        <p className="font-bold text-slate-700">Completed Math Level {i}</p>
                        <p className="text-xs text-slate-400">Today at 10:30 AM</p>
                      </div>
                      <div className="ml-auto text-green-500 font-bold">+5 ⭐</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'reports' && (
            <div className="animate-fade-in">
              <h2 className="text-3xl font-bold text-slate-800 mb-6">Detailed Reports</h2>
              
              {(user?.plan || 'free') === 'free' ? (
                <div className="bg-gradient-to-r from-slate-800 to-slate-900 rounded-2xl p-8 text-center text-white shadow-xl">
                  <div className="text-6xl mb-4">🔒</div>
                  <h3 className="text-2xl font-bold mb-2">Unlock Detailed Reports</h3>
                  <p className="text-blue-200 mb-6 max-w-md mx-auto">Upgrade to TinyMath Pro to see exactly where your child is excelling and where they need help.</p>
                  <button onClick={() => setActiveTab('membership')} className="bg-blue-500 hover:bg-blue-400 text-white px-8 py-3 rounded-full font-bold transition-colors">
                    View Upgrade Options
                  </button>
                </div>
              ) : children.length === 0 ? (
                <div className="text-center p-8 bg-slate-100 rounded-2xl border-2 border-dashed border-slate-300 text-slate-500">
                  No profiles found. Add a child to see reports!
                </div>
              ) : (
                <div className="space-y-6">
                  {children.map((child) => (
                    <div key={child._id} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                      <div className="flex justify-between items-start mb-6">
                        <div>
                          <h3 className="text-2xl font-bold text-slate-800">Monitoring: {child.name}</h3>
                          <p className="text-slate-500 font-medium mt-1">
                            Difficulty: <span className={`px-2 py-0.5 rounded-md text-sm ${
                              child.age <= 2 ? 'bg-purple-100 text-purple-700' : 
                              child.age <= 4 ? 'bg-blue-100 text-blue-700' : 
                              'bg-red-100 text-red-700'
                            }`}>
                              {child.age <= 2 ? 'Sensory (Easy)' : child.age <= 4 ? 'Counting (Medium)' : 'Logic (Hard)'}
                            </span>
                          </p>
                        </div>
                        <button 
                          onClick={() => handleResetChildProgress(child._id)}
                          className="text-sm bg-red-50 text-red-600 px-4 py-2 rounded-lg hover:bg-red-100 transition-colors font-bold border border-red-100"
                        >
                          Reset Scores
                        </button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                        <div className="bg-slate-50 p-5 rounded-xl border border-slate-100">
                          <p className="text-xs text-slate-400 uppercase font-bold tracking-wider mb-1">Current Level</p>
                          <p className="text-3xl font-bold text-slate-700">{child.currentLevel || 1}</p>
                        </div>
                        <div className="bg-slate-50 p-5 rounded-xl border border-slate-100">
                          <p className="text-xs text-slate-400 uppercase font-bold tracking-wider mb-1">Stars Collected</p>
                          <p className="text-3xl font-bold text-yellow-500">{child.stars || 0} ⭐</p>
                        </div>
                        <div className="bg-slate-50 p-5 rounded-xl border border-slate-100">
                          <p className="text-xs text-slate-400 uppercase font-bold tracking-wider mb-1">Total Achievement</p>
                          <p className="text-3xl font-bold text-green-600">{child.highScore || 0}</p>
                        </div>
                      </div>

                      <div className="bg-slate-50 p-6 rounded-xl border border-slate-100">
                        <div className="flex justify-between text-sm mb-2 font-bold text-slate-600">
                          <span>Progress to Level {(child.currentLevel || 1) + 1}</span>
                          <span>{child.stars || 0} / 20 Stars</span>
                        </div>
                        <div className="w-full h-4 bg-slate-200 rounded-full overflow-hidden shadow-inner">
                          <div 
                            className="h-full bg-gradient-to-r from-yellow-400 to-yellow-600 transition-all duration-1000 ease-out shadow-sm"
                            style={{ width: `${Math.min(((child.stars || 0) / 20) * 100, 100)}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'profile' && (
            <div className="animate-fade-in">
              <h2 className="text-3xl font-bold text-slate-800 mb-6">Child Profiles</h2>
              
              {/* List Existing Children */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                {children.map((child) => (
                  <div key={child._id} className="bg-white p-6 rounded-2xl shadow-lg border-2 border-blue-100 hover:border-blue-300 transition-all relative overflow-hidden group">
                    {/* Decorative background circle */}
                    <div className="absolute -right-6 -top-6 w-24 h-24 bg-blue-50 rounded-full group-hover:bg-blue-100 transition-colors"></div>
                    
                    <div className="relative z-10 flex items-center gap-4">
                      <div className="w-16 h-16 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center text-3xl shadow-md text-white">
                        {child.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-slate-800">{child.name}</h3>
                        <p className="text-slate-500 font-medium">{getCurriculumName(child.age)}</p>
                        <div className="flex flex-col mt-1 gap-1">
                          <div className="flex items-center gap-2 text-yellow-600 font-bold text-sm">
                            <span>🏆</span> High Score: {child.highScore || 0}
                          </div>
                          <div className="text-xs text-slate-500 font-semibold bg-slate-100 px-2 py-1 rounded-md">
                             Game: {child.age <= 2 ? "Sensory Garden 🌸" : child.age <= 4 ? "Counting Quest 🦁" : "Logic Lab 🧪"}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Delete Button */}
                    <button 
                      onClick={(e) => { e.stopPropagation(); handleDeleteChild(child._id); }}
                      className="absolute top-2 right-2 text-slate-300 hover:text-red-500 p-2 transition-colors z-20"
                      title="Delete Profile"
                    >
                      🗑️
                    </button>

                    <div className="mt-6 flex gap-3">
                      <button 
                        onClick={() => handlePlayAsChild(child)}
                        className="flex-1 bg-blue-600 text-white py-2 rounded-lg font-bold hover:bg-blue-700 transition-colors shadow-md flex items-center justify-center gap-2"
                      >
                        <span>🎮</span> Play
                      </button>
                      <div className="px-3 py-2 bg-blue-50 text-blue-600 rounded-lg font-bold text-sm flex items-center">
                        Lvl {child.currentLevel}
                      </div>
                    </div>
                  </div>
                ))}
                
                {children.length === 0 && (
                  <div className="col-span-2 text-center p-8 bg-slate-100 rounded-2xl border-2 border-dashed border-slate-300 text-slate-500">
                    No profiles yet. Add your child below!
                  </div>
                )}
              </div>

              {/* Add Child Form */}
              <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 max-w-lg">
                <h3 className="text-xl font-bold text-slate-800 mb-4">Add New Profile</h3>
                <form onSubmit={handleAddChild} className="space-y-4">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-1">Child's Name</label>
                    <input 
                      type="text" 
                      required
                      className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none"
                      value={addChildForm.name}
                      onChange={(e) => setAddChildForm({...addChildForm, name: e.target.value})}
                      placeholder="e.g. Tommy"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-1">Age</label>
                    <input 
                      type="number" 
                      required
                      min="1"
                      max="10"
                      className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none"
                      value={addChildForm.age}
                      onChange={(e) => setAddChildForm({...addChildForm, age: e.target.value})}
                      placeholder="e.g. 4"
                    />
                  </div>
                  <button type="submit" className="w-full bg-green-500 hover:bg-green-600 text-white font-bold py-3 rounded-lg transition-colors">
                    + Add Child
                  </button>
                </form>
              </div>
            </div>
          )}

          {activeTab === 'parent-profile' && (
            <div className="animate-fade-in">
              <h2 className="text-3xl font-bold text-slate-800 mb-6">Parent Profile</h2>
              <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 max-w-2xl">
                <div className="flex items-center gap-6 mb-8">
                  <div className="w-24 h-24 bg-blue-600 rounded-full flex items-center justify-center text-4xl text-white">
                    {user ? user.fullName.charAt(0).toUpperCase() : 'P'}
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-slate-800">{user ? user.fullName : 'Parent Name'}</h3>
                    <p className="text-slate-500">Parent Account</p>
                  </div>
                </div>
                
                {user && !isEditing && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-bold text-slate-500 mb-1">Email Address</label>
                      <p className="text-lg text-slate-800">{user.email}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-slate-500 mb-1">Full Name</label>
                      <p className="text-lg text-slate-800">{user.fullName}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-slate-500 mb-1">Gender</label>
                      <p className="text-lg text-slate-800 capitalize">{user.gender}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-slate-500 mb-1">Phone Number</label>
                      <p className="text-lg text-slate-800">{user.phone || 'Not set'}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-slate-500 mb-1">Nationality</label>
                      <p className="text-lg text-slate-800">{user.nationality || 'Not set'}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-slate-500 mb-1">State</label>
                      <p className="text-lg text-slate-800">{user.state || 'Not set'}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-slate-500 mb-1">Date of Birth</label>
                      <p className="text-lg text-slate-800">{user.dateOfBirth ? new Date(user.dateOfBirth).toLocaleDateString() : 'Not set'}</p>
                    </div>
                    <div className="md:col-span-2 mt-4">
                      <button 
                        onClick={handleEditClick}
                        className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                      >
                        Update Profile
                      </button>
                    </div>
                  </div>
                )}

                {user && isEditing && (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-1">Full Name</label>
                      <input
                        type="text"
                        className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none"
                        value={editForm.fullName}
                        onChange={(e) => setEditForm({...editForm, fullName: e.target.value})}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-1">Gender</label>
                      <select
                        className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                        value={editForm.gender}
                        onChange={(e) => setEditForm({...editForm, gender: e.target.value})}
                      >
                        <option value="male">Male</option>
                        <option value="female">Female</option>
                        <option value="other">Other</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-1">Phone Number</label>
                      <input
                        type="tel"
                        className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none"
                        value={editForm.phone}
                        onChange={(e) => setEditForm({...editForm, phone: e.target.value})}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-1">Nationality</label>
                      <input
                        type="text"
                        className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none"
                        value={editForm.nationality}
                        onChange={(e) => setEditForm({...editForm, nationality: e.target.value})}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-1">State</label>
                      <input
                        type="text"
                        className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none"
                        value={editForm.state}
                        onChange={(e) => setEditForm({...editForm, state: e.target.value})}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-1">Date of Birth</label>
                      <input
                        type="date"
                        className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none"
                        value={editForm.dateOfBirth}
                        onChange={(e) => setEditForm({...editForm, dateOfBirth: e.target.value})}
                      />
                    </div>
                    <div className="flex gap-4 mt-6">
                      <button onClick={handleSaveProfile} className="bg-green-500 text-white px-6 py-2 rounded-lg hover:bg-green-600">Save Changes</button>
                      <button onClick={() => setIsEditing(false)} className="bg-gray-300 text-gray-700 px-6 py-2 rounded-lg hover:bg-gray-400">Cancel</button>
                    </div>
                  </div>
                )}

                {!user && <p className="text-red-500">Please log in to view profile details.</p>}
              </div>
            </div>
          )}

          {activeTab === 'membership' && (
            <div className="animate-fade-in">
              <h2 className="text-3xl font-bold text-slate-800 mb-6">Membership & Finance</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className={`bg-white p-8 rounded-2xl shadow-sm border ${user?.plan === 'pro' ? 'border-slate-200' : 'border-green-500 ring-4 ring-green-50'}`}>
                  <h3 className="text-xl font-bold text-slate-600 mb-2">Free Plan</h3>
                  <div className="text-4xl font-bold text-slate-800 mb-4">$0<span className="text-lg text-slate-400">/mo</span></div>
                  <ul className="space-y-3 text-slate-600 mb-8">
                    <li>✓ Basic Math Games</li>
                    <li>✓ Limited Progress History</li>
                    <li>✓ Ad-Free Experience</li>
                    <li>✓ 1 Child Profile</li>
                  </ul>
                  <button disabled={user?.plan !== 'pro'} className={`w-full py-3 rounded-xl border-2 font-bold ${user?.plan !== 'pro' ? 'bg-green-100 text-green-700 border-green-200' : 'border-slate-200 text-slate-600'}`}>
                    {user?.plan !== 'pro' ? 'Current Plan' : 'Downgrade'}
                  </button>
                </div>

                <div className={`bg-slate-900 text-white p-8 rounded-2xl shadow-xl border-4 ${user?.plan === 'pro' ? 'border-green-500' : 'border-blue-500'} relative overflow-hidden`}>
                  <div className="absolute top-0 right-0 bg-blue-500 text-xs font-bold px-3 py-1 rounded-bl-xl">RECOMMENDED</div>
                  <h3 className="text-xl font-bold text-blue-200 mb-2">TinyMath Pro</h3>
                  <div className="text-4xl font-bold mb-4">$9.99<span className="text-lg text-blue-300">/mo</span></div>
                  <ul className="space-y-3 text-blue-100 mb-8">
                    <li>✓ Unlock All 50+ Levels</li>
                    <li>✓ Advanced Analytics</li>
                    <li>✓ Multiple Child Profiles</li>
                    <li>✓ Printable Worksheets</li>
                  </ul>
                  {user?.plan === 'pro' ? (
                     <div className="space-y-3">
                       <button className="w-full py-3 rounded-xl bg-green-500 text-white font-bold cursor-default">Active Plan ✅</button>
                       <button onClick={() => alert("Redirecting to billing portal...")} className="w-full py-3 rounded-xl bg-slate-700 hover:bg-slate-600 text-white font-bold transition-colors">Manage Subscription</button>
                     </div>
                  ) : (
                     <button onClick={handleUpgrade} className="w-full py-3 rounded-xl bg-blue-500 hover:bg-blue-400 font-bold transition-colors">Upgrade Now</button>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'settings' && <Settings onReset={handleFactoryReset} />}
        </div>
      </main>
    </div>
  );
};

export default ParentDashboard;