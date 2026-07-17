import React, { useState, useEffect, useRef } from 'react';
import { metricsService } from '../services/metricsService';
import type { ServiceName } from '../services/metricsService';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';

const SERVICES: { id: ServiceName; label: string }[] = [
  { id: 'app-authors', label: 'Authors Service' },
  { id: 'app-books', label: 'Books Service' },
  { id: 'app-customers', label: 'Customers Service' },
  { id: 'traefik', label: 'Traefik Proxy' }
];

function aggregateMetric(metrics: Record<string, string>, prefix: string): number | null {
  let sum = 0;
  let found = false;
  for (const key in metrics) {
    if (key.startsWith(prefix)) {
      const val = parseFloat(metrics[key]);
      if (!isNaN(val)) {
        sum += val;
        found = true;
      }
    }
  }
  return found ? sum : null;
}


function CircularProgress({ percentage, label, color = '#6366f1' }: { percentage: number, label: string, color?: string }) {
  const circleRef = useRef<SVGCircleElement>(null);
  const container = useRef<HTMLDivElement>(null);
  const radius = 45;
  const circumference = 2 * Math.PI * radius;
  
  useGSAP(() => {
    if (circleRef.current) {
      const offset = circumference - (percentage / 100) * circumference;
      gsap.fromTo(circleRef.current, 
        { strokeDashoffset: circumference },
        { strokeDashoffset: offset, duration: 1.5, ease: 'power3.out', delay: 0.2 }
      );
    }
  }, { scope: container, dependencies: [percentage] });

  return (
    <div ref={container} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', margin: '1rem' }}>
      <div style={{ position: 'relative', width: '120px', height: '120px' }}>
        <svg width="120" height="120" style={{ transform: 'rotate(-90deg)' }}>
          <circle cx="60" cy="60" r={radius} fill="transparent" stroke="var(--border)" strokeWidth="10" />
          <circle
            ref={circleRef}
            cx="60"
            cy="60"
            r={radius}
            fill="transparent"
            stroke={color}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference}
          />
        </svg>
        <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.25rem', fontWeight: 'bold', color: 'var(--text-h)' }}>
          {percentage.toFixed(1)}%
        </div>
      </div>
      <div style={{ marginTop: '1rem', fontSize: '0.875rem', fontWeight: 600, color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
        {label}
      </div>
    </div>
  );
}


function AnimatedCounter({ value, label, suffix = '' }: { value: number, label: string, suffix?: string }) {
  const numberRef = useRef<HTMLDivElement>(null);
  const container = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    if (numberRef.current) {
      const obj = { val: 0 };
      gsap.to(obj, {
        val: value,
        duration: 1.5,
        ease: 'power3.out',
        delay: 0.1,
        onUpdate: () => {
          if (numberRef.current) {
            numberRef.current.innerText = Math.floor(obj.val).toString() + suffix;
          }
        }
      });
    }
  }, { scope: container, dependencies: [value] });

  return (
    <div ref={container} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', margin: '1rem' }}>
      <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem', textAlign: 'center' }}>
        {label}
      </div>
      <div ref={numberRef} style={{ fontSize: '2.5rem', fontWeight: 'bold', color: 'var(--text-h)' }}>
        0{suffix}
      </div>
    </div>
  );
}

function AccordionSection({ service, isOpen, onClick }: { service: { id: ServiceName, label: string }, isOpen: boolean, onClick: () => void }) {
  const [metrics, setMetrics] = useState<Record<string, string> | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const hasFetched = useRef(false);

  const wrapperRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let isMounted = true;
    if (isOpen && !hasFetched.current) {
      hasFetched.current = true;
      const fetchMetrics = async () => {
        setLoading(true);
        setError(null);
        try {
          const data = await metricsService.getMetrics(service.id);
          if (isMounted) {
            setMetrics(data);
            setLoading(false);
          }
        } catch (err: any) {
          if (isMounted) {
            setError(err.message || 'Failed to fetch metrics');
            setLoading(false);
            hasFetched.current = false;
          }
        }
      };
      fetchMetrics();
    }
    return () => { isMounted = false; };
  }, [isOpen, service.id]);

  useGSAP(() => {
    if (wrapperRef.current) {
      if (isOpen) {
        gsap.to(wrapperRef.current, { height: 'auto', opacity: 1, duration: 0.5, ease: 'power3.out' });
        
        if (metrics && contentRef.current) {
          gsap.fromTo(contentRef.current.querySelectorAll('.metric-card'),
            { y: 30, opacity: 0 },
            { y: 0, opacity: 1, stagger: 0.1, duration: 0.6, ease: 'back.out(1.2)', delay: 0.1, clearProps: 'all' }
          );
        }
      } else {
        gsap.to(wrapperRef.current, { height: 0, opacity: 0, duration: 0.4, ease: 'power3.inOut' });
      }
    }
  }, { dependencies: [isOpen, metrics], scope: wrapperRef, revertOnUpdate: false });

  const renderDashboard = () => {
    if (!metrics || Object.keys(metrics).length === 0) return null;

    const cards: React.ReactNode[] = [];

    if (service.id.startsWith('app-')) {
      const sysCpu = aggregateMetric(metrics, 'system_cpu_usage') || 0;
      const procCpu = aggregateMetric(metrics, 'process_cpu_usage') || 0;
      const heap = aggregateMetric(metrics, 'jvm_memory_used_bytes{area="heap"') || 0;
      const threads = aggregateMetric(metrics, 'jvm_threads_live_threads') || 0;
      const uptime = aggregateMetric(metrics, 'process_uptime_seconds') || 0;
      const reqs = aggregateMetric(metrics, 'http_server_requests_seconds_count') || 0;

      cards.push(
        <div key="sysCpu" className="data-card metric-card" style={{ display: 'flex', justifyContent: 'center' }}>
          <CircularProgress percentage={sysCpu * 100} label="System CPU" color="#ec4899" />
        </div>,
        <div key="procCpu" className="data-card metric-card" style={{ display: 'flex', justifyContent: 'center' }}>
          <CircularProgress percentage={procCpu * 100} label="Process CPU" color="#8b5cf6" />
        </div>,
        <div key="heap" className="data-card metric-card" style={{ display: 'flex', justifyContent: 'center' }}>
          <AnimatedCounter value={heap / 1024 / 1024} label="JVM Heap Used" suffix=" MB" />
        </div>,
        <div key="threads" className="data-card metric-card" style={{ display: 'flex', justifyContent: 'center' }}>
          <AnimatedCounter value={threads} label="Active Threads" />
        </div>,
        <div key="uptime" className="data-card metric-card" style={{ display: 'flex', justifyContent: 'center' }}>
          <AnimatedCounter value={uptime} label="Uptime" suffix=" s" />
        </div>,
        <div key="reqs" className="data-card metric-card" style={{ display: 'flex', justifyContent: 'center' }}>
          <AnimatedCounter value={reqs} label="Total HTTP Requests" />
        </div>
      );
    } else if (service.id === 'traefik') {
      const reqs = aggregateMetric(metrics, 'traefik_entrypoint_requests_total') || 0;
      const conns = aggregateMetric(metrics, 'traefik_entrypoint_open_connections') || 0;
      const mem = aggregateMetric(metrics, 'process_resident_memory_bytes') || aggregateMetric(metrics, 'go_memstats_alloc_bytes') || 0;
      const uptime = aggregateMetric(metrics, 'process_uptime_seconds') || 0;

      cards.push(
        <div key="reqs" className="data-card metric-card" style={{ display: 'flex', justifyContent: 'center' }}>
          <AnimatedCounter value={reqs} label="Total Requests" />
        </div>,
        <div key="conns" className="data-card metric-card" style={{ display: 'flex', justifyContent: 'center' }}>
          <AnimatedCounter value={conns} label="Open Connections" />
        </div>,
        <div key="mem" className="data-card metric-card" style={{ display: 'flex', justifyContent: 'center' }}>
          <AnimatedCounter value={mem / 1024 / 1024} label="Memory Used" suffix=" MB" />
        </div>,
        <div key="uptime" className="data-card metric-card" style={{ display: 'flex', justifyContent: 'center' }}>
          <AnimatedCounter value={uptime} label="Uptime" suffix=" s" />
        </div>
      );
    }

    return (
      <div className="data-grid" ref={contentRef}>
        {cards}
      </div>
    );
  };

  return (
    <div style={{ marginBottom: '1rem', borderRadius: '1rem', background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.1)', overflow: 'hidden' }}>
      <button
        onClick={onClick}
        style={{ width: '100%', padding: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'transparent', border: 'none', cursor: 'pointer', color: '#fff', fontSize: '1.25rem', fontWeight: 'bold' }}
      >
        <span>{service.label}</span>
        <span style={{ transform: isOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.3s ease' }}>▼</span>
      </button>

      <div ref={wrapperRef} style={{ height: 0, opacity: 0, overflow: 'hidden' }}>
        <div style={{ padding: '1.5rem', borderTop: '1px solid rgba(255, 255, 255, 0.1)' }}>
          {loading && <div style={{ textAlign: 'center', color: '#6366f1', padding: '2rem' }}>Loading metrics...</div>}
          {error && <div style={{ color: '#ef4444', padding: '2rem', textAlign: 'center', background: 'rgba(239, 68, 68, 0.1)', borderRadius: '0.5rem' }}>Error: {error}</div>}
          {!loading && !error && renderDashboard()}
        </div>
      </div>
    </div>
  );
}

export default function HomePage() {
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({});

  const toggleSection = (id: string) => {
    setOpenSections(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  return (
    <div className="page-container">
      <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
        <h1 style={{ fontSize: '3.5rem', color: '#fff', textShadow: '0 2px 10px rgba(0,0,0,0.5)', marginBottom: '0.5rem' }}>Home - Dashboard</h1>
        <p style={{ color: '#94a3b8', fontSize: '1.2rem' }}>Métricas de los Servicios</p>
      </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {SERVICES.map(service => (
            <AccordionSection
              key={service.id}
              service={service}
              isOpen={openSections[service.id]}
              onClick={() => toggleSection(service.id)}
            />
          ))}
        </div>
    </div>
  );
}
