// Each portrait fills a 64 × 64 viewBox. Keep the backdrop separate for the picker.
const avatars = (() => {
  const pair = art => `${art}<g transform="translate(64 0) scale(-1 1)">${art}</g>`;
  const eyes = (x, y, r = 3) => pair(`
    <circle cx="${x}" cy="${y}" r="${r}" fill="#202538"/>
    <circle cx="${x - 0.7}" cy="${y - 1}" r="0.95" fill="#fff"/>`);
  const blush = (x, y) => pair(`<ellipse cx="${x}" cy="${y}" rx="3.8" ry="2.4" fill="#ff8190" opacity=".78"/>`);
  const muzzle = `
    <path fill="#282335" d="M28 39c0-2.6 8-2.6 8 0 0 1.8-2.7 4-4 4s-4-2.2-4-4Z"/>
    <path fill="none" stroke="#3b2534" stroke-width="1.9" stroke-linecap="round" d="M32 42v2m-5.2.6c.9 2.2 4 1.8 5.2-.6 1.2 2.4 4.3 2.8 5.2.6"/>`;

  return [
    {
      name: 'Fox', color: '#ffdbb2',
      art: `
        ${pair(`
          <path fill="#df5326" d="M10 30Q7 20 10 10Q11 6 16 9Q24 13 27 20Z"/>
          <path fill="#803529" d="M13 25Q11 18 13 13Q19 14 23 20Z"/>
          <path fill="#ffb78b" d="M14 26L15 17L21 21Z"/>`)}
        <path fill="#fa7624" d="M6 39l3-5-2 1c4-11 10-18 22-19l-3-3q6-1 10 3c13 1 19 8 21 19l-2-1 3 5c-5 9-15 14-26 14S11 48 6 39Z"/>
        <path fill="#ff9435" d="M16 25q16-14 32 0c-8-2-11 1-16 9-5-8-8-11-16-9"/>
        <path fill="#fff7dd" d="M6 39q5-2 10-1l-2-2c8-1 12 2 18 4 6-2 10-5 18-4l-2 2q5-1 10 1c-5 9-15 15-26 15S11 48 6 39Z"/>
        ${eyes(22, 32)}${blush(16, 40)}${muzzle}`,
    },
    {
      name: 'Panda', color: '#d1d6ff',
      art: `
        ${pair(`
          <circle cx="16" cy="19" r="10.2" fill="#242539"/>
          <circle cx="16" cy="19" r="6.2" fill="#484664"/>`)}
        <path fill="#dadeee" d="M8 36a24 22 0 0 1 48 0c0 12-10 18-24 18S8 48 8 36"/>
        <path fill="#fffef8" d="M8 35a24 22 0 0 1 48 0c0 10-10 16-24 16S8 45 8 35"/>
        ${pair(`
          <ellipse cx="21" cy="32.5" rx="7.3" ry="8.8" transform="rotate(32 21 32.5)" fill="#35374e"/>
          <circle cx="21.5" cy="32.7" r="4" fill="#fff"/>`)}
        ${eyes(22, 32, 3.6)}${blush(15, 41)}${muzzle}`,
    },
    {
      name: 'Frog', color: '#b6f1d9',
      art: `
        <path fill="#359754" d="M6 36a26 18 0 1 1 52 0c0 11-12 18-26 18S6 47 6 36"/>
        <path fill="#7ad35a" d="M6 35a26 17 0 1 1 52 0c0 10-12 16-26 16S6 45 6 35"/>
        ${pair(`
          <circle cx="19.5" cy="22.5" r="11.5" fill="#7ad35a"/>
          <circle cx="19.5" cy="22.5" r="7.9" fill="#fffef5"/>`)}
        <path fill="#d9f892" d="M12 45C19 39 45 39 52 45q-8 7-20 7t-20-7"/>
        ${eyes(20.5, 23, 4.2)}${blush(13.5, 35)}
        <path stroke="#224134" stroke-width="2.6" stroke-linecap="round" fill="none" d="M21 33q11 10 22 0"/>`,
    },
    {
      name: 'Bear', color: '#ffe298',
      art: `
        ${pair(`
          <circle cx="15" cy="19.5" r="9" fill="#b35d37"/>
          <circle cx="15" cy="19.5" r="5.7" fill="#7f392c"/>`)}
        <path fill="#a54f2e" d="M8 36a24 22 0 0 1 48 0c0 11-10 18-24 18S8 47 8 36"/>
        <path fill="#d8864b" d="M8 35a24 22 0 0 1 48 0c0 10-10 16-24 16S8 45 8 35"/>
        <ellipse cx="32" cy="42" rx="10" ry="8" fill="#ffe2aa"/>
        ${eyes(21, 32)}${blush(15, 39)}${muzzle}`,
    },
    {
      name: 'Bunny', color: '#ffc9e1',
      art: `
        ${pair(`
          <ellipse cx="22" cy="20" rx="7.4" ry="15.4" fill="#fffaf7" transform="rotate(-13 22 20)"/>
          <ellipse cx="22" cy="19" rx="3.6" ry="10.4" fill="#f899aa" transform="rotate(-13 22 19)"/>`)}
        <path fill="#ebdceb" d="M10 39a22 18 0 0 1 44 0c0 10-9 16-22 16S10 49 10 39"/>
        <path fill="#fffaf7" d="M10 38a22 18 0 0 1 44 0c0 8-9 14-22 14S10 46 10 38"/>
        ${eyes(22, 36)}${blush(17, 42)}
        <path fill="#d45c79" d="M29 39q3-2 6 0 0 2-3 3-3-1-3-3"/>
        <path fill="none" stroke="#482f42" stroke-width="2" stroke-linecap="round" d="M27 44q2 3 5-1 3 4 5 1"/>`,
    },
    {
      name: 'Cat', color: '#bce5ff',
      art: `
        <path fill="#63598e" d="M9 29Q7 13 11 10Q14 8 24 16Q32 14 40 16Q50 8 53 10Q57 13 55 29C61 46 46 54 32 54S3 46 9 29Z"/>
        <path fill="#918bcb" d="M9 28Q7 12 11 9Q14 7 24 15Q32 13 40 15Q50 7 53 9Q57 12 55 28C61 43 46 51 32 51S3 43 9 28Z"/>
        ${pair(`<path fill="#ffb2bd" d="M13 23Q11 17 13 13Q17 14 20 18Z"/>`)}
        <path fill="#655d93" d="M29 14q3 14 6 0h-6m-5 1q3 11 3 0h-3m13 0q0 11 3 0h-3"/>
        <path fill="#efe9ff" d="M17 46c1-10 9-8 15-13 6 5 14 3 15 13-7 7-23 7-30 0"/>
        ${eyes(22, 32)}${blush(16, 38)}${muzzle}
        ${pair(`<path stroke="#3b3159" stroke-width="1.9" stroke-linecap="round" d="M14 39l-9-1m10 4-8 2"/>`)}`,
    },
    {
      name: 'Penguin', color: '#a6e7e8',
      art: `
        <path fill="#2b3751" d="M10 37Q11 14 28 13l-4-4q7 0 10 4 19 0 20 24c1 12-9 17-22 17S9 49 10 37"/>
        <path fill="#fffdf7" d="M14 38C14 26 24 19 32 28 40 19 50 26 50 38c0 9-9 14-18 14S14 47 14 38"/>
        ${eyes(23, 34, 2.8)}${blush(19, 41)}
        <path fill="#e27222" d="M25 40q7-8 14 0-7 10-14 0"/>
        <path fill="#ffbb30" d="M25 40q7-9 14 0-7 4-14 0"/>`,
    },
    {
      name: 'Tiger', color: '#ffd0c6',
      art: `
        ${pair(`
          <circle cx="15" cy="19" r="8.5" fill="#4d2b24"/>
          <circle cx="15" cy="19" r="5.5" fill="#ffd28f"/>`)}
        <path fill="#fa9f27" d="M7 36a25 22 0 0 1 50 0c0 11-11 18-25 18S7 47 7 36"/>
        <path fill="#583022" d="M28 14q4 23 8 0Z"/>
        ${pair(`
          <path fill="#583022" d="M19 17q12 13 5-2Zm-11 12q19 8-1 6Zm0 12q19-3 3 5Z"/>
          <ellipse fill="#fff4cf" cx="26" cy="43" rx="10" ry="8"/>`)}
        ${eyes(22, 32)}${blush(17, 38)}${muzzle}`,
    },
  ];
})();
