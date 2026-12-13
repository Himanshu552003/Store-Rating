import { getFileUrl } from '../api/axios';

const COLORS = ['#2563eb', '#16a34a', '#db2777', '#ea580c', '#7c3aed', '#0891b2', '#ca8a04'];

// same name always gets the same background color
function getColor(name = '') {
  let sum = 0;
  for (let i = 0; i < name.length; i++) {
    sum += name.charCodeAt(i);
  }
  return COLORS[sum % COLORS.length];
}

// profile picture, or the first letter of the name when there is no picture
function Avatar({ user, size = 36 }) {
  const style = { width: size, height: size, fontSize: size * 0.45 };

  if (user.avatar) {
    return <img className="avatar" src={getFileUrl(user.avatar)} alt={user.name} style={style} />;
  }

  return (
    <span className="avatar avatar-letter" style={{ ...style, background: getColor(user.name) }}>
      {user.name.trim().charAt(0).toUpperCase()}
    </span>
  );
}

export default Avatar;
