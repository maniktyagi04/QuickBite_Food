import React from 'react';
import { useApp } from '../context/AppContext';

export const OopInspector: React.FC = () => {
  const { oopLogs, clearOopLogs } = useApp();

  return (
    <div className="oop-inspector">
      <div className="oop-inspector-header">
        <h5>🎓 Academic OOP & SOLID Console Inspector</h5>
        <button 
          onClick={clearOopLogs} 
          style={{ color: '#ff4757', fontSize: '0.8rem', fontWeight: 'bold' }}
        >
          Clear
        </button>
      </div>
      <div className="oop-console-log">
        {oopLogs.length === 0 ? (
          <div style={{ color: '#64748b', fontStyle: 'italic' }}>
            No actions logged yet. Interact with the application to see OOP patterns run in real-time.
          </div>
        ) : (
          oopLogs.map((log, index) => {
            const parts = log.split('] ');
            const timestamp = parts[0] + ']';
            const message = parts[1];
            
            // Highlight OOP keywords for pedagogical visual feedback
            let coloredMessage = <span>{message}</span>;
            if (message.startsWith('OOP Instantiation:')) {
              coloredMessage = <span style={{ color: '#a7f3d0' }}>{message}</span>;
            } else if (message.startsWith('Polymorphism:')) {
              coloredMessage = <span style={{ color: '#fef08a' }}>{message}</span>;
            } else if (message.startsWith('Adapter Pattern:')) {
              coloredMessage = <span style={{ color: '#fbcfe8' }}>{message}</span>;
            } else if (message.startsWith('Composition:')) {
              coloredMessage = <span style={{ color: '#bae6fd' }}>{message}</span>;
            } else if (message.startsWith('Dependency Inversion:')) {
              coloredMessage = <span style={{ color: '#ddd6fe' }}>{message}</span>;
            }

            return (
              <div key={index} style={{ marginBottom: '0.2rem' }}>
                <span style={{ color: '#64748b' }}>{timestamp}</span>{' '}
                <span className="oop-log-arrow">»</span> {coloredMessage}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
