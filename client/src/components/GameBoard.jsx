import { Fragment } from 'react';

function fmt(n) {
  return n >= 0 ? `+${n}` : `${n}`;
}

export default function GameBoard({ matrix, strategyLabels, rowPick, colPick, finished, humanControlsCol, mover, onPickRow, onPickCol }) {
  const size = matrix.length;
  const revealed = rowPick !== null && colPick !== null;
  const rowEnabled = !finished && rowPick === null && mover === 'row';
  const colEnabled = !finished && colPick === null && mover === 'col' && humanControlsCol;

  return (
    <div className="grid-area" style={{ gridTemplateColumns: `80px repeat(${size}, 1fr)` }}>
      <div className="corner" />
      {strategyLabels.map((label, c) => (
        <button
          key={`col-${label}`}
          type="button"
          className={`col-btn${revealed && colPick === c ? ' locked' : ''}`}
          disabled={!colEnabled}
          onClick={() => onPickCol(c)}
        >
          {label}
        </button>
      ))}

      {strategyLabels.map((rowLabel, r) => (
        <Fragment key={`row-${rowLabel}`}>
          <button type="button" className={`row-btn${revealed && rowPick === r ? ' locked' : ''}`} disabled={!rowEnabled} onClick={() => onPickRow(r)}>
            {rowLabel}
          </button>
          {matrix[r].map((cell, c) => {
            const classes = ['cell'];
            if (revealed) {
              if (rowPick === r && colPick === c) classes.push('both-hi');
              else if (rowPick === r) classes.push('row-hi');
              else if (colPick === c) classes.push('col-hi');
            }
            return (
              <div key={`cell-${r}-${c}`} className={classes.join(' ')}>
                <div className="pair">
                  <span className="p1v">{fmt(cell[0])}</span>
                  <span className="sep">,</span>
                  <span className="p2v">{fmt(cell[1])}</span>
                </div>
              </div>
            );
          })}
        </Fragment>
      ))}
    </div>
  );
}
