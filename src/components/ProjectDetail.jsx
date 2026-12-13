import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import ProjectArtwork from './ProjectArtwork';
import Magnetic from './Magnetic';

export default function ProjectDetail({ project, onBack, onNext }) {
  const viewRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.detail-anim', {
        y: 36,
        opacity: 0,
        duration: 0.85,
        stagger: 0.08,
        ease: 'expo.out',
        clearProps: 'transform',
      });
    }, viewRef);

    return () => ctx.revert();
  }, [project.id]);

  return (
    <main
      ref={viewRef}
      className="detail-view"
      data-barba="container"
      data-barba-namespace={`project-${project.id}`}
    >
      <Magnetic strength={0.22}>
        <button
          type="button"
          className="detail-back-btn detail-anim"
          onClick={onBack}
          data-cursor="pointer"
        >
          <ArrowLeft size={15} />
          <span>Back to Portfolio</span>
        </button>
      </Magnetic>

      <div className="section-eyebrow detail-anim">
        Case Study {project.index} — {project.category}
      </div>

      <h1 className="detail-hero-title detail-anim">{project.title}</h1>
      <p className="detail-subtitle detail-anim">{project.summary}</p>

      <div className="detail-visual-frame detail-anim">
        <ProjectArtwork palette={project.palette} variant={project.variant} />
      </div>

      <div className="detail-meta-grid detail-anim">
        <div>
          <div className="detail-meta-label">Client</div>
          <div className="detail-meta-value">{project.client}</div>
        </div>
        <div>
          <div className="detail-meta-label">Role</div>
          <div className="detail-meta-value">{project.role}</div>
        </div>
        <div>
          <div className="detail-meta-label">Year</div>
          <div className="detail-meta-value">{project.year}</div>
        </div>
        <div>
          <div className="detail-meta-label">Impact</div>
          <div className="detail-meta-value">{project.metrics.join(' · ')}</div>
        </div>
      </div>

      <div className="detail-body-grid detail-anim">
        <div>
          <h2 className="detail-block-title">The Challenge</h2>
          <p className="detail-block-text">{project.challenge}</p>
        </div>
        <div>
          <h2 className="detail-block-title">The Motion & Engineering</h2>
          <p className="detail-block-text">{project.solution}</p>
        </div>
      </div>

      <div
        className="detail-anim"
        style={{
          marginTop: 72,
          paddingTop: 32,
          borderTop: '1px solid rgba(244, 242, 236, 0.12)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 20,
        }}
      >
        <Magnetic strength={0.2}>
          <button
            type="button"
            className="osmo-btn"
            onClick={onBack}
            data-cursor="pointer"
          >
            <span className="osmo-btn-fill" />
            <ArrowLeft size={14} />
            <span>All Selected Works</span>
          </button>
        </Magnetic>

        <Magnetic strength={0.2}>
          <button
            type="button"
            className="osmo-btn osmo-btn--solid"
            onClick={onNext}
            data-cursor="view"
            data-cursor-label="NEXT"
          >
            <span className="osmo-btn-fill" />
            <span>Next Case Study</span>
            <ArrowUpRight size={15} />
          </button>
        </Magnetic>
      </div>
    </main>
  );
}
