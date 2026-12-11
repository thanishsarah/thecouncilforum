import React from 'react';

export function TcfMark({ className = 'w-8 h-8' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="20" cy="20" r="18" stroke="#004587" strokeWidth="1.5" />
      <circle cx="20" cy="20" r="12.5" stroke="#2FB4E9" strokeWidth="1" strokeDasharray="2.5 3.5" />
      <path d="M8 24.5C12.5 18.5 27.5 18.5 32 24.5" stroke="#004587" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M12.5 15.5H27.5" stroke="#004587" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="20" cy="11.5" r="2" fill="#2FB4E9" />
      <circle cx="13.5" cy="26.5" r="1.6" fill="#004587" />
      <circle cx="20" cy="25" r="1.6" fill="#004587" />
      <circle cx="26.5" cy="26.5" r="1.6" fill="#004587" />
    </svg>
  );
}

export function PassMatrixCode({ code }: { code: string }) {
  // Deterministic visual verification matrix derived from the ticket code string
  const cells: boolean[] = [];
  let hash = 2166136261;
  for (let i = 0; i < code.length; i++) {
    hash ^= code.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  for (let i = 0; i < 49; i++) {
    const row = Math.floor(i / 7);
    const col = i % 7;
    const isCorner =
      (row < 2 && col < 2) || (row < 2 && col > 4) || (row > 4 && col < 2);
    if (isCorner) {
      cells.push(true);
    } else {
      const bit = ((hash >>> (i % 24)) ^ (i * 7)) & 1;
      cells.push(bit === 1);
    }
  }

  return (
    <svg
      viewBox="0 0 70 70"
      className="w-[76px] h-[76px] shrink-0 border border-black/12 bg-white p-1.5"
      role="img"
      aria-label={`Verification matrix for ticket ${code}`}
    >
      {cells.map((filled, idx) => {
        if (!filled) return null;
        const x = (idx % 7) * 10;
        const y = Math.floor(idx / 7) * 10;
        return <rect key={idx} x={x + 1} y={y + 1} width="8" height="8" fill="#004587" />;
      })}
    </svg>
  );
}
