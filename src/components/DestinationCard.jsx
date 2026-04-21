import { Link } from 'react-router-dom';

export default function DestinationCard({ dest }) {
  return (
    <Link to={`/trip-details/${dest.id}`} className="bento-item small-card" style={{textDecoration: 'none', display: 'block', height: '300px'}}>
        <img src={dest.image || 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=800&q=80'} alt={dest.name} className="bento-img" />
        <div className="card-overlay gradient-t"></div>
        <div className="card-content">
            <span className="card-badge">{dest.category || 'Popular'}</span>
            <h3 className="card-title text-shadow">{dest.name}</h3>
        </div>
    </Link>
  );
}
