export default function Learn({ onBegin }) {
  return (
    <section className="panel fade-in">
      <h2>About this study</h2>
      <p className="prose">
        Game theory examines how rational agents choose strategies when the outcome for each
        depends on what the others do. This application lets you step through that idea directly:
        pick a scenario, choose how many strategies are available, and play it out — against
        another person, a rule-based opponent, or a language model reasoning about the same matrix.
      </p>
      <p className="prose" style={{ marginTop: 14 }}>
        Every round, both sides commit to a choice before either sees the other's — a simultaneous
        move, hidden until revealed. The computer opponent ranges from uniform randomness, to a
        myopic best response, to an approximation of Nash equilibrium computed through fictitious
        play: two idealised players repeatedly best-responding to each other's history until their
        beliefs settle.
      </p>
      <div className="controls">
        <button type="button" className="btn" onClick={onBegin}>
          Begin
        </button>
      </div>
    </section>
  );
}
