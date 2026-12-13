import { useState } from 'react';

// shows 5 stars, clickable when onChange is passed
function StarRating({ value = 0, onChange, size = 'medium' }) {
  const [hovered, setHovered] = useState(0);
  const readOnly = !onChange;
  const active = hovered || value;

  return (
    <div className={`stars stars-${size} ${readOnly ? 'read-only' : ''}`} onMouseLeave={() => setHovered(0)}>
      {[1, 2, 3, 4, 5].map((star) => (
        <span
          key={star}
          className={star <= Math.round(active) ? 'star filled' : 'star'}
          onClick={() => !readOnly && onChange(star)}
          onMouseEnter={() => !readOnly && setHovered(star)}
          role={readOnly ? undefined : 'button'}
          title={readOnly ? undefined : `${star} star${star > 1 ? 's' : ''}`}
        >
          ★
        </span>
      ))}
    </div>
  );
}

export default StarRating;
