import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import NewTrip from './pages/NewTrip';
import TripDetail from './pages/TripDetail';
import MyTrips from './pages/MyTrips';
import SharedTrip from './pages/SharedTrip';
import './styles/globals.css';

function App() {
  return (
    <div className="min-h-screen bg-dark-900 text-white font-inter">
      <Router>
        <main>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/trips" element={<MyTrips />} />
            <Route path="/trips/new" element={<NewTrip />} />
            <Route path="/trips/:id" element={<TripDetail />} />
            <Route path="/shared-trip/:id" element={<SharedTrip />} />
          </Routes>
        </main>
      </Router>
    </div>
  );
}

export default App;