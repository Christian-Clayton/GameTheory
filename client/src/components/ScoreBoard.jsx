export default function ScoreBoard({ rowLabel, colLabel, scoreRow, scoreCol, mover, finished }) {
  return (
    <div className="scoreboard">
      <div className={`score${!finished && mover === 'row' ? ' active' : ''}`}>
        <div>
          <div className="label p1">{rowLabel}</div>
        </div>
        <div className="num">{scoreRow}</div>
      </div>
      <div className={`score${!finished && mover === 'col' ? ' active' : ''}`}>
        <div>
          <div className="label p2">{colLabel}</div>
        </div>
        <div className="num">{scoreCol}</div>
      </div>
    </div>
  );
}
