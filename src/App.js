import React from 'react';
import Header from './components/Header';
import RouteSelector from './components/RouteSelector';
//import TestBackendConnection from './components/TestBackendConnection';
import './App.css';

function App() {
  return (
    <div className="App" style={{
      fontFamily: 'Arial, sans-serif',
      backgroundColor: '#f0f2f5',
      minHeight: '100vh',
      padding: '20px'
    }}>
      <Header />
      
      <div style={{
        maxWidth: '1000px',
        margin: '0 auto'
      }}>
        <RouteSelector />
        {/* <TestBackendConnection/> */}
      </div>
    </div>
  );
}

export default App;
