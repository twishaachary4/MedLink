import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Stethoscope, Calendar, ArrowRight } from 'lucide-react';
import { apiFetch } from '../../services/api';

export default function DoctorsVisited() {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    apiFetch('/api/patient/doctors-visited')
      .then(setDoctors)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <h1 style={{ fontSize: '1.75rem', marginBottom: 4 }}>Doctors Visited</h1>
      <p style={{ color: 'var(--text-muted)', marginBottom: 22 }}>
        Automatically compiled from your reports. Click any doctor to filter your Home timeline.
      </p>

      {loading ? (
        <div className="card">Loading doctors...</div>
      ) : doctors.length === 0 ? (
        <div className="card" style={{ color: 'var(--text-muted)' }}>
          No doctor visits recorded yet.
        </div>
      ) : (
        <div className="grid-2">
          {doctors.map((d) => (
            <button
              key={d.doctorName}
              type="button"
              className="card"
              onClick={() =>
                navigate(`/patient?doctor=${encodeURIComponent(d.doctorName)}`)
              }
              style={{
                textAlign: 'left',
                cursor: 'pointer',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 14,
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                  <Stethoscope size={18} style={{ color: 'var(--primary)' }} />
                  <strong style={{ fontSize: '1.06rem' }}>{d.doctorName}</strong>
                </div>
                <div style={{ display: 'flex', gap: 14, fontSize: '0.86rem', color: 'var(--text-muted)' }}>
                  <span>{d.visitCount} visit{d.visitCount > 1 ? 's' : ''}</span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <Calendar size={13} /> Last: {new Date(d.lastVisitDate).toLocaleDateString()}
                  </span>
                </div>
              </div>
              <ArrowRight size={18} style={{ color: 'var(--text-muted)' }} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
