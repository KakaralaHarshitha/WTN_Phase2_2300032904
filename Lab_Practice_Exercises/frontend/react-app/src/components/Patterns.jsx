import { useState } from 'react';

export function withCard(Component) {
  function CardWrapped(props) {
    return <section className="card"><Component {...props} /></section>;
  };
  CardWrapped.displayName = `withCard(${Component.displayName || Component.name || 'Component'})`;
  return CardWrapped;
}

export function MouseTracker({ children }) {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  return <div className="mouse-tracker" onMouseMove={event => setPosition({ x: event.clientX, y: event.clientY })}>
    {children(position)}
  </div>;
}
