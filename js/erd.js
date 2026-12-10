// ERD drawn from DBF.tables, laid out like the lab diagram.
(function () {
  const { tables } = DBF;
  const W = 248, HEAD = 30, ROW = 22;
  const POS = { MsCustomer: [2, 2], TransactionHeader: [302, 16], MsStaff: [602, 2], TransactionDetail: [302, 194], MsWallet: [302, 350] };

  function box(name, used) {
    const tb = tables[name], [x, y] = POS[name];
    const fks = (tb.fks || []).flatMap((f) => f[1]);
    const h = HEAD + tb.columns.length * ROW + 6;
    const rows = tb.columns.map(([col, type], i) => {
      const pk = tb.pk.includes(col), fk = fks.includes(col);
      const ty = y + HEAD + i * ROW + 17;
      const cls = (pk ? ' pk' : '') + (fk ? ' fk' : '');
      return `<text class="erd-key" x="${x + 8}" y="${ty}">${pk && fk ? 'PF' : pk ? 'PK' : fk ? 'FK' : ''}</text>
        <text class="erd-col${cls}" x="${x + 32}" y="${ty}">${col}</text>
        <text class="erd-type" x="${x + W - 8}" y="${ty}" text-anchor="end">${type.toLowerCase()}</text>`;
    }).join('');
    return `<g class="erd-table${used.includes(name) ? ' used' : ''}">
      <rect class="erd-box" x="${x}" y="${y}" width="${W}" height="${h}" rx="9"/>
      <text class="erd-name" x="${x + W / 2}" y="${y + 20}" text-anchor="middle">${name}</text>
      <path class="erd-rule" d="M${x} ${y + HEAD}h${W}"/>${rows}</g>`;
  }

  // Relationship lines: bar = "one" end, circle + crow's foot = "many" end.
  const LINKS = [
    'M250 66H302', 'M260 58v16', 'M292 58L302 66L292 74', // customer 1 - n header
    'M602 66H550', 'M592 58v16', 'M560 58L550 66L560 74', // staff 1 - n header
    'M426 140V194', 'M418 150h16', 'M418 184L426 194L434 184', // header 1 - n detail
    'M426 350V296', 'M418 340h16', 'M418 306L426 296L434 306' // wallet 1 - n detail
  ];
  const DOTS = [[285, 66], [567, 66], [426, 318]];

  DBF.erd = (used = []) => `<svg class="erd" viewBox="0 0 852 456" role="img" aria-label="ERD: MsCustomer and MsStaff each have many TransactionHeader rows. TransactionHeader has many TransactionDetail rows, and each MsWallet appears in many TransactionDetail rows.">
    ${LINKS.map((d) => `<path class="erd-link" d="${d}"/>`).join('')}
    ${DOTS.map(([x, y]) => `<circle class="erd-dot" cx="${x}" cy="${y}" r="5"/>`).join('')}
    ${Object.keys(POS).map((n) => box(n, used)).join('')}
  </svg>`;
})();
