import React from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Rankings from './pages/Rankings';
import Submit from './pages/Submit';
import Login from './pages/Login';
import Register from './pages/Register';
import { Layers, Heart, ShieldCheck, Github } from 'lucide-react';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100 selection:bg-emerald-500 selection:text-white">
          
          {/* Top Sticky Navbar */}
          <Navbar />

          {/* Main Content Area */}
          <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-8">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/rankings" element={<Rankings />} />
              <Route path="/submit" element={<Submit />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
            </Routes>
          </main>

          {/* Footer */}
          <footer className="border-t border-slate-800/80 bg-slate-900/60 py-8 mt-auto">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center space-x-2 text-sm text-slate-400">
                <Layers className="w-4 h-4 text-emerald-400" />
                <span>Crowd-Sourced Resource Allocation Tool</span>
                <span className="text-slate-600">•</span>
                <span className="text-xs text-slate-500">Transparent Multi-Factor Scoring</span>
              </div>

              <div className="flex items-center space-x-6 text-xs text-slate-400">
                <div className="flex items-center space-x-1.5 text-slate-400">
                  <ShieldCheck className="w-4 h-4 text-teal-400" />
                  <span>1 Vote Per Member Enforced</span>
                </div>
                <div className="flex items-center space-x-1.5 text-slate-400">
                  <span>Built with React + Express + SQLite</span>
                </div>
              </div>
            </div>
          </footer>

        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
