function fmt(n) {
  return n >= 0 ? `+${n}` : `${n}`;
}

export default function GameLog({ history, strategyLabels }) {
  if (history.length === 0) {
    return <div className="log"><div className="row">No rounds played yet.</div></div>;
  }
  return (
    <div className="log">
      {[...history].reverse().map((h) => (
        <div className="row" key={h.round}>
          <span className="p1c">{strategyLabels[h.row]}</span> × <span className="p2c">{strategyLabels[h.col]}</span> →{' '}
          Row <span className={h.rowPayoff >= 0 ? 'pos' : 'neg'}>{fmt(h.rowPayoff)}</span>, Col{' '}
          <span className={h.colPayoff >= 0 ? 'pos' : 'neg'}>{fmt(h.colPayoff)}</span>
        </div>
      ))}
    </div>
  );
}
