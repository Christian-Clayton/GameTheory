import HeroIllustration from './HeroIllustration.jsx';

export default function Splash({ onBegin, onLearn }) {
  return (
    <section className="hero fade-in">
      <div>
        <span className="hero-eyebrow">A Study in Strategy</span>
        <h1 className="hero-title">Game Theory</h1>
        <p className="hero-subtitle">Explore decisions, interactions, and equilibrium.</p>
        <div className="hero-actions">
          <button type="button" className="btn" onClick={onBegin}>
            Begin
          </button>
          <button type="button" className="btn link" onClick={onLearn}>
            Learn
          </button>
        </div>
      </div>
      <HeroIllustration className="hero-illustration" />
    </section>
  );
}
