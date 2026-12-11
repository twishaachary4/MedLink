import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FileUp,
  Share2,
  BrainCircuit,
  Stethoscope,
  ShieldCheck,
  Clock,
  Activity,
  FileSearch,
  ArrowRight,
  Award,
  Languages,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { apiFetch } from '../services/api';

const HOW_IT_WORKS = [
  {
    step: '01',
    icon: FileUp,
    title: 'Patient Uploads Reports',
    desc: 'Upload lab reports, prescriptions, or imaging—or capture multi-page photos via camera—automatically unified into a clean PDF.',
  },
  {
    step: '02',
    icon: Share2,
    title: 'Shares with a Doctor',
    desc: 'Select specific records and grant timed access to a verified clinician by name, email, or department.',
  },
  {
    step: '03',
    icon: BrainCircuit,
    title: 'Doctor Runs AI Screening',
    desc: 'Clinicians combine shared medical images with structured vitals for explainable, non-diagnostic decision support.',
  },
  {
    step: '04',
    icon: Stethoscope,
    title: 'Doctor Reviews & Replies',
    desc: 'Clinicians accept, edit, or reject AI suggestions, log an audit trail, and send a reply—immediately revoking file access.',
  },
];

const FEATURES = [
  {
    icon: Activity,
    title: 'Explainable Results',
    desc: 'Approximate region heatmaps and clinical parameter risk breakdowns show what influenced each suggestion.',
  },
  {
    icon: ShieldCheck,
    title: 'Confidence & Abstention',
    desc: 'Every finding reports low, medium, or high confidence with percentages, and abstains when image quality is poor.',
  },
  {
    icon: FileSearch,
    title: 'Patient Record Management',
    desc: 'Monthly grouped timelines, doctor visit summaries, and optional AI autofill for effortless record organization.',
  },
  {
    icon: Stethoscope,
    title: 'Clinician Review Queue',
    desc: 'Human-in-the-loop workflow where the doctor’s Accept, Edit, or Reject decision is the final saved record.',
  },
  {
    icon: Clock,
    title: 'Timed Access Sharing',
    desc: 'Reports are only visible during the active sharing window and are removed from doctor access once replied or closed.',
  },
  {
    icon: ShieldCheck,
    title: 'Complete Audit Trail',
    desc: 'Every AI screening run, review decision, reply, and case closure is timestamped and stored for accountability.',
  },
];

export default function HomePage() {
  const [doctors, setDoctors] = useState([]);

  useEffect(() => {
    apiFetch('/api/public/doctors')
      .then(setDoctors)
      .catch(() => {});
  }, []);

  return (
    <div>
      <Navbar />

      {/* Hero */}
      <section style={{ padding: '72px 0 56px' }}>
        <div className="container" style={{ maxWidth: 960, textAlign: 'center' }}>
          <span className="badge badge-sage" style={{ marginBottom: 18 }}>
            Multimodal Clinical Decision-Support Prototype
          </span>
          <h1
            style={{
              fontSize: 'clamp(2.1rem, 4.5vw, 3.3rem)',
              lineHeight: 1.12,
              marginBottom: 18,
            }}
          >
            Thoughtful AI screening that supports clinicians, never replaces them.
          </h1>
          <p
            style={{
              fontSize: '1.08rem',
              color: 'var(--text-muted)',
              maxWidth: 680,
              margin: '0 auto 30px',
            }}
          >
            MedLink connects patients and doctors through structured medical records,
            timed-access sharing, and multimodal vision-plus-vitals decision support with
            transparent confidence and human review.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 14, flexWrap: 'wrap' }}>
            <Link to="/signup" className="btn btn-primary">
              Get Started <ArrowRight size={16} />
            </Link>
            <Link to="/login" className="btn btn-secondary">
              Sign In to Portal
            </Link>
          </div>
        </div>
      </section>

      {/* About */}
      <section id="about" style={{ padding: '36px 0' }}>
        <div className="container">
          <div
            className="card"
            style={{
              background: 'var(--bg-subtle)',
              padding: '34px 32px',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
              gap: 28,
              alignItems: 'center',
            }}
          >
            <div>
              <span className="badge badge-blue" style={{ marginBottom: 10 }}>
                About the Platform
              </span>
              <h2 style={{ fontSize: '1.75rem', marginBottom: 12 }}>
                Built for clarity, privacy, and clinical confirmation.
              </h2>
              <p style={{ color: 'var(--text-muted)', marginBottom: 0 }}>
                MedLink never issues definitive diagnoses. Every AI output uses cautious
                decision-support phrasing—highlighting possible findings, parameter
                disagreements, and uncertainty—so clinicians stay firmly in control.
              </p>
            </div>
            <div className="grid-2" style={{ gap: 14 }}>
              <div className="card" style={{ padding: 16 }}>
                <div style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--primary)' }}>
                  PDF-First
                </div>
                <div style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>
                  Images &amp; camera captures unified into portable PDFs
                </div>
              </div>
              <div className="card" style={{ padding: 16 }}>
                <div style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--accent)' }}>
                  Zero Retention
                </div>
                <div style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>
                  Doctor access ends immediately after reply or Done
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" style={{ padding: '48px 0' }}>
        <div className="container">
          <div style={{ marginBottom: 28 }}>
            <h2 style={{ fontSize: '1.85rem', marginBottom: 8 }}>How it works</h2>
            <p style={{ color: 'var(--text-muted)', margin: 0 }}>
              A four-step clinical loop from patient upload to verified clinician response.
            </p>
          </div>
          <div className="grid-2" style={{ gap: 18 }}>
            {HOW_IT_WORKS.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.step} className="card" style={{ display: 'flex', gap: 16 }}>
                  <div
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: 12,
                      background: 'var(--bg-subtle)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'var(--primary)',
                      flexShrink: 0,
                    }}
                  >
                    <Icon size={20} />
                  </div>
                  <div>
                    <div
                      style={{
                        fontSize: '0.76rem',
                        fontWeight: 700,
                        color: 'var(--accent)',
                        marginBottom: 4,
                      }}
                    >
                      STEP {item.step}
                    </div>
                    <h3 style={{ fontSize: '1.08rem', marginBottom: 6 }}>{item.title}</h3>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem', margin: 0 }}>
                      {item.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Clinician Profiles (Inspired by unfazed.in) */}
      <section id="doctors" style={{ padding: '48px 0' }}>
        <div className="container">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              flexWrap: 'wrap',
              gap: 14,
              marginBottom: 26,
            }}
          >
            <div>
              <span className="badge badge-sage" style={{ marginBottom: 8 }}>
                Verified Clinicians
              </span>
              <h2 style={{ fontSize: '1.85rem', margin: 0 }}>
                Meet the specialists on MedLink
              </h2>
            </div>
            <Link to="/signup" className="btn btn-secondary btn-sm">
              Join as a Doctor
            </Link>
          </div>

          <div className="grid-3">
            {doctors.map((doc) => (
              <div
                key={doc._id}
                className="card"
                style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 14 }}>
                    <div
                      style={{
                        width: 54,
                        height: 54,
                        borderRadius: '50%',
                        background: 'var(--primary)',
                        color: 'var(--primary-contrast)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 700,
                        fontSize: '1.15rem',
                        overflow: 'hidden',
                        flexShrink: 0,
                      }}
                    >
                      {doc.profilePicture ? (
                        <img
                          src={doc.profilePicture}
                          alt={doc.name}
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                      ) : (
                        doc.name
                          .split(' ')
                          .slice(0, 2)
                          .map((p) => p[0])
                          .join('')
                      )}
                    </div>
                    <div>
                      <h3 style={{ fontSize: '1.06rem', marginBottom: 2 }}>{doc.name}</h3>
                      <span className="badge badge-blue">{doc.department || 'General'}</span>
                    </div>
                  </div>
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: 16 }}>
                    {doc.bio ||
                      'Experienced clinician providing structured report review and decision-support screening.'}
                  </p>
                </div>

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    paddingTop: 12,
                    borderTop: '1px solid var(--border)',
                    fontSize: '0.82rem',
                    color: 'var(--text-muted)',
                  }}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                    <Award size={14} /> {doc.experienceYears || 6}+ yrs exp
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                    <Languages size={14} /> {(doc.languages || ['English']).join(', ')}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" style={{ padding: '48px 0 16px' }}>
        <div className="container">
          <div style={{ marginBottom: 28 }}>
            <h2 style={{ fontSize: '1.85rem', marginBottom: 8 }}>Core Capabilities</h2>
            <p style={{ color: 'var(--text-muted)', margin: 0 }}>
              Designed around safety, explainability, and strict role-based data boundaries.
            </p>
          </div>
          <div className="grid-3">
            {FEATURES.map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.title} className="card">
                  <div
                    style={{
                      width: 38,
                      height: 38,
                      borderRadius: 10,
                      background: 'var(--accent-soft)',
                      color: 'var(--text)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginBottom: 12,
                    }}
                  >
                    <Icon size={18} />
                  </div>
                  <h3 style={{ fontSize: '1.04rem', marginBottom: 6 }}>{f.title}</h3>
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', margin: 0 }}>
                    {f.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
