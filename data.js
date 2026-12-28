// Taals, metronome patterns and raags. Edit freely: the app builds its menus from this file.
//
// Theka format: one word per beat, vibhags split by |. A vibhag starts with its mark:
// X = sam, 0 = khali, a number = that tali. "-" is a rest. DhaGe = two strokes in one beat.
// Add /2 to a word for a half beat, as in Dha/2.
//
// Each taal is a list of styles: [name, theka, from BPM, up to BPM].
// "Auto" uses the first style whose tempo range fits.
const TAALS = {
  Teentaal: [
    ['Theka', 'X Dha Dhin Dhin Dha|2 Dha Dhin Dhin Dha|0 Dha Tin Tin Ta|3 Ta Dhin Dhin Dha', 55, 300],
    ['Slow, filled', 'X Dha Dhin Dhin DhaDha|2 Dha Dhin Dhin DhaDha|0 Dha Tin Tin TaTa|3 TaTiRaKiTa Dhin Dhin DhaTiRaKiTa', 10, 54],
    ['Fast', 'X Dha - Dhin Dha|2 Dha - Dhin Dha|0 Dha - Tin Ta|3 Ta - Dhin Dha', 301, 700]],
  Keherwa: [
    ['Theka', 'X Dha Ge Na Ti|0 Na Ke Dhi Na', 10, 700],
    ['Bhajan', 'X Dha- TiNa -Ti Na-|0 Ta- TiNa -Dhi Na-'],
    ['Ghazal', 'X Dha - Na Ti|0 Na - Dhi Na'],
    ['Folk', 'X Dhin - NaDhin -|0 Dhin - Na -'],
    ['Laggi', 'X DhaTi NaDha TiNa DhaGe|0 TaTi NaDha TiNa DhaGe']],
  Dadra: [
    ['Theka', 'X Dha Dhi Na|0 Dha Tu Na', 10, 700],
    ['Dha Tin Na', 'X Dha Dhin Na|0 Na Tin Na'],
    ['Ghazal', 'X Dha - Tin|0 Na Dhin Na'],
    ['Laggi', 'X DhaTi DhaDha TiNa|0 TaTi DhaDha TiNa']],
  Rupak: [
    ['Theka', '0 Tin Tin Na|1 Dhi Na|2 Dhi Na', 45, 700],
    ['Slow, filled', '0 Tin Tin TiRaKiTa|1 Dhin NaNa|2 Dhin NaNa', 10, 44],
    ['Ghazal', '0 Tin - Na|1 Dhin -|2 Dha Ge']],
  Jhaptaal: [
    ['Theka', 'X Dhi Na|2 Dhi Dhi Na|0 Tin Na|3 Dhi Dhi Na', 50, 700],
    ['Slow, filled', 'X Dhin NaNa|2 Dhin Dhin NaTiRa|0 Tin NaNa|3 Dhin Dhin NaTiRa', 10, 49]],
  Ektaal: [
    ['Theka', 'X Dhin Dhin|0 DhaGe TiRaKiTa|2 Tu Na|0 Kat Ta|3 DhaGe TiRaKiTa|4 Dhin Na', 10, 219],
    ['Fast', 'X Dhin -|0 Dha Ge|2 Tu Na|0 Kat Ta|3 Dha Ge|4 Dhin Na', 220, 700]],
  Bhajani: [
    ['Theka', 'X Dhin- NaDhin -Dhin Na-|0 Tin- NaTin -Tin Na-', 10, 700],
    ['Dha Ti', 'X DhaTi DhaDhin -Dhin Na-|0 DhaTi DhaTin -Tin NaGe']],
  'Ada Chautaal': [['Theka', 'X Dhin TiRaKiTa|2 Dhin Na|0 Tu Na|3 Kat Ta|0 TiRaKiTa Dhin|4 Na Dhin|0 Dhin Na']],
  Addha: [['Sitarkhani', 'X Dha -Dhin - Dha|2 Dha -Dhin - Dha|0 Dha -Tin - Ta|3 Ta -Dhin - Dha']],
  'Ardha Jhaptaal': [['Theka', 'X Dhin Na|2 Dhin Dhin Na']],
  Chautaal: [['Theka', 'X Dha Dha|0 Din Ta|2 KiTa Dha|0 Din Ta|3 TiTa KaTa|4 GaDi GaNa']],
  Deepchandi: [
    ['Theka', 'X Dha Dhin -|2 Dha Dha Tin -|0 Ta Tin -|3 Dha Dha Dhin -', 60, 700],
    ['Slow, filled', 'X Dha Dhin -Ge|2 Dha DhaGe Tin -Ke|0 Ta Tin -Ke|3 Dha DhaGe Dhin -Ge', 10, 59]],
  Dhamar: [['Theka', 'X Ka Dhi Te Dhi Te|2 Dha -|0 Ge Ti Te|3 Ti Te Ta -']],
  Dhumali: [['Theka', 'X Dha Dhi|2 Dha Tin|0 TaKa Dhin|3 DhaGe TiRaKiTa']],
  Farodast: [['Theka', 'X Dhin Dhin|0 DhaGe TiRaKiTa|2 Tu Na|0 Kat Ta|3 DhaTe TeDhi|4 NaKe DhaTe|5 TeDhi NaKe']],
  Gajamukhi: [['Theka', 'X Dhin - TaKa Dhin Na|2 Tu Na|3 Kat - Ta|0 TaKa Dhin|4 Na Dhin Dhin Na']],
  'Jai Taal': [['Theka', 'X Dhin TiRaKiTa|2 Dhin Na|0 - TiRaKiTa|3 Dhin Na|0 Tu Na|4 Dhin|5 Dhin Na']],
  'Jat Taal': [['Theka', 'X Dha Dhin|2 DhaDha Tin|0 Ta Tin|3 DhaDha Dhin']],
  Jhampa: [['Theka', 'X Dha -|2 Dhin Ta -|0 Dhet Ta|3 KaTa GaDi GaNa']],
  Jhampak: [['Theka', 'X Dhi Dhi Na|2 Dhi Na']],
  Jhoomra: [['Theka', 'X Dhin -Dha TiRaKiTa|2 Dhin Dhin DhaGe TiRaKiTa|0 Tin -Ta TiRaKiTa|3 Dhin Dhin DhaGe TiRaKiTa']],
  'Matta Taal': [['Theka', 'X Dha TiRaKiTa|2 Dhi Na|0 Tu NaTe|3 DhiDhi NaDhi DhiNa']],
  'Pancham Sawari': [['Theka', 'X Dhi Na DhiDhi|2 Kat DhiDhi NaDhi DhiNa|0 TinKe TinNa TiRaKiTa TuNa|3 KatTa DhiDhi NaDhi DhiNa']],
  Pashto: [['Theka', 'X Tin - TiRaKiTa|2 Dhin Na|3 Dha Dha']],
  Pauri: [['Theka', 'X Ge TiTa|0 Ta GeTa']],
  'Rudra Taal': [['Theka', 'X Dha|0 DhiNa|2 NaGe|3 Dhet|4 Dhet|0 DhiNa|5 NaGe|6 TiTa|7 KaTa|8 GaDi|0 GaNa']],
  Rupakra: [['Theka', 'X Dha Dhin Na|2 Dhin Na|3 Dhin Dhin Na']],
  Shashthi: [['Theka', 'X Dhin Dhin|2 DhaGe TiTa Dhin NaNa']],
  'Shikhar Taal': [['Theka', 'X Dha TaKa Dhin TaKa Tun Na|0 Dhin TaKa Dhum KiTa TaKa Dhet|2 Dha TiTa|3 KaTa GaDi GaNa']],
  Sooltaal: [['Theka', 'X Dha Dha|0 Din Ta|2 KiTa Dha|3 TiTa KaTa|0 GaDi GaNa']],
  Teevra: [['Theka', 'X Dha Din Ta|2 TiTa KaTa|3 GaDi GaNa']],
  Tilwada: [['Theka', 'X Dha TiRaKiTa Dhin Dhin|2 Dha Dha Tin Tin|0 Ta TiRaKiTa Dhin Dhin|3 Dha Dha Dhin Dhin']],
  Yamuna: [['Theka', 'X Dha -Dha|0 -TiNa|2 TiRaKiTa DhiNaGeNa']],
  'Ardha Jai Taal': [['Theka', 'X DhinDhin DhaGeTiTa|0 TuNa KatTa|2 DhiNa DhiDhi Na/2']],
  Chachar: [['Theka', 'X Dha - Dhin -|2 Dha Dha Tin -|0 Ta - Tin -|3 Dha Dha Dhin -']],
  'Chartal ki Sawari': [['Theka', 'X Dhin TiRaKiTa|2 Dhin Na|0 Tu NaNa|3 Kat Ta|4 DhiDhi NaDhi DhiNa']],
  Kalawati: [['Theka', 'X Dhin TiRaKiTa|2 Dhin Na|0 Tu Na|3 Kat Ta|4 DhiDhi Na/2']],
  Moghuli: [['Theka', '0 Tin - Na|1 Dhin Dhin|2 Na Na']],
  'Neel Taal': [['Theka', '0 Tin Tin Na|1 Dhin Na|2 DhiNa DhiDhi Na/2']],
  Sadra: [['Theka', 'X Dha Ge|2 Dha Ge Dhin|0 Ta Ge|3 Dha Ge Ge']],
  'Sardha Rupak': [['Theka', '0 Tin -Tin - Na -/2|1 Dhin Dha TiRaKiTa|2 Dhin -Dha TiRaKiTa']],
  Shashanka: [['Theka', '0 Tin Ta TiRaKiTa|1 DhinNa|2 DhaGe Na/2']],
  'Shiva Taal': [['Theka', 'X Dhin Dhin|2 DhaGe TiRaKiTa|0 TuNa KatTa|3 DhiDhi NaDhi DhiNa']],
  Soolfaak: [['Theka', 'X Dha Dha|0 Dhi Na|2 Dhi Na|3 TiTa KaTa|0 GaDi GaNa']],
  Sunand: [['Theka', 'X Dhin Na|2 Dhin Dhin Na|0 Tin Na|3 DhiNa DhiDhi Na/2']]
};
const METRO = [2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 14, 16];

// Raags: name | thaat | time | tanpura first string | aaroh | avroh | vadi, samvadi
// S r R g G m M P d D n N (small = komal, M = tivra Ma). .N = lower octave, S' = upper octave.
const RAAGS = `
Abhogi|Kafi|Night|m|S R g m D S'|S' D m g R S|m, S
Adana|Asavari|Late night|P|S R m P n S'|S' d n P m P g m R S|S', P
Ahir Bhairav|Bhairav|Morning|P|S r G m P D n S'|S' n D P m G r S|m, S
Alhaiya Bilawal|Bilawal|Late morning|P|S R G P N D N S'|S' N D P D n D P m G R S|D, G
Asavari|Asavari|Late morning|P|S R m P d S'|S' n d P m g R S|d, g
Bageshri|Kafi|Late night|m|S g m D n S'|S' n D m g R S|m, S
Bahar|Kafi|Spring, night|m|S g m P g m n D N S'|S' n P m P g m R S|m, S
Bairagi|Bhairav|Early morning|m|S r m P n S'|S' n P m r S|m, S
Basant|Poorvi|Spring, night|P|S G M d r' S'|r' N d P M G M G r S|S', P
Bhairav|Bhairav|Early morning|P|S r G m P d N S'|S' N d P m G r S|d, r
Bhairavi|Bhairavi|Morning|P|S r g m P d n S'|S' n d P m g r S|m, S
Bhimpalasi|Kafi|Afternoon|P|.n S g m P n S'|S' n D P m g R S|m, S
Bhinna Shadja|Bilawal|Night|m|S G m D N S'|S' N D m G S|m, S
Bhoopali|Kalyan|Early night|P|S R G P D S'|S' D P G R S|G, D
Bihag|Bilawal|Late night|P|S G m P N S'|S' N D P M P G m G R S|G, N
Bilaskhani Todi|Bhairavi|Morning|P|S r g P d S'|r' n d m g r S|d, g
Brindavani Sarang|Kafi|Midday|P|S R m P N S'|S' n P m R S|R, P
Chandrakauns|Bhairavi|Late night|m|S g m d N S'|S' N d m g S|m, S
Charukeshi|Mixed|Any time|P|S R G m P d n S'|S' n d P m G R S|P, S
Darbari Kanada|Asavari|Late night|P|.n S R g R S m P d n S'|S' d n P m P g m R S|R, P
Des|Khamaj|Night|P|S R m P N S'|S' n D P m G R G S|R, P
Deshkar|Bilawal|Morning|P|S R G P D S'|S' D P G P D P G R S|D, G
Dhani|Kafi|Any time|P|S g m P n S'|S' n P m g S|g, n
Durga|Bilawal|Night|m|S R m P D S'|S' D P m R S|m, S
Gara|Khamaj|Evening|P|S G m P D N S'|S' n D P m G R g R S|G, N
Gaud Malhar|Kafi|Monsoon|P|S R G m R P m P D N S'|S' D n P m G m R S|m, S
Gaud Sarang|Kalyan|Midday|P|S G R m G P M D P N D S'|S' N D P M P G m R P R S|G, D
Gorakh Kalyan|Khamaj|Night|m|S R m D n D S'|S' n D P m R S|S, m
Gujari Todi|Todi|Morning|d|S r g M d N S'|S' N d M g r S|d, r
Gunkali|Bhairav|Morning|P|S r m P d S'|S' d P m r S|d, r
Hameer|Kalyan|Night|P|S R S G m D N D S'|S' N D P M P D P G m R S|D, G
Hamsadhwani|Bilawal|Evening|P|S R G P N S'|S' N P G R S|S, P
Hindol|Kalyan|Spring, morning|D|S G M D N D S'|S' N D M G S|D, G
Jaijaiwanti|Khamaj|Late night|P|S R G m P N S'|S' n D P m G R g R S|R, P
Jaunpuri|Asavari|Late morning|P|S R m P d n S'|S' n d P m g R S|d, g
Jhinjhoti|Khamaj|Night|P|S R G m P D S'|S' n D P m G R S|G, D
Jog|Khamaj|Late night|P|S G m P n S'|S' n P m G m g S|m, S
Jogiya|Bhairav|Early morning|m|S r m P d S'|S' N d P m r S|m, S
Kafi|Kafi|Night|P|S R g m P D n S'|S' n D P m g R S|P, S
Kalavati|Khamaj|Late night|P|S G P D n D S'|S' n D P G S|P, S
Kamod|Kalyan|Night|P|S R P M P D P N D S'|S' N D P M P D P G m P G m R S|P, R
Kedar|Kalyan|Night|m|S m G P M P D N S'|S' N D P M P D P m R S|m, S
Khamaj|Khamaj|Night|P|S G m P D N S'|S' n D P m G R S|G, N
Kirwani|Mixed|Night|P|S R g m P d N S'|S' N d P m g R S|P, S
Lalit|Poorvi|Before dawn|m|.N r G m M m G M d N S'|r' N d M d M m G r S|m, S
Madhukauns|Mixed|Night|P|S g M P n S'|S' n P M g S|P, S
Madhuvanti|Mixed|Afternoon|P|.N S g M P N S'|S' N D P M g R S|P, S
Malkauns|Bhairavi|Late night|m|.n S g m d n S'|S' n d m g S|m, S
Maru Bihag|Kalyan|Night|P|.N S G M P N S'|S' N D P M G m G R S|G, N
Marwa|Marwa|Sunset|D|.N r G M D N D S'|r' N D M G r S|r, D
Megh|Kafi|Monsoon|P|S R m P n S'|S' n P m R S|S, P
Miyan Ki Malhar|Kafi|Monsoon|P|S R m P n D N S'|S' n P m P g m R S|m, S
Miyan Ki Todi|Todi|Morning|P|S r g M d N S'|S' N d P M g r S|d, g
Multani|Todi|Afternoon|P|.N S g M P N S'|S' N d P M g r S|P, S
Nand|Kalyan|Night|P|S G m P D N P S'|S' N D P M P G m D P R S|S, P
Nat Bhairav|Mixed|Morning|P|S R G m P d N S'|S' N d P m G R S|m, S
Pahadi|Bilawal|Evening|P|S R G P D S'|S' N D P G m G R S|S, P
Patdeep|Kafi|Afternoon|P|.N S g m P N S'|S' N D P m g R S|P, S
Pilu|Kafi|Afternoon|P|.N S g m P N S'|S' n D P d P m g R S .N S|g, N
Poorvi|Poorvi|Sunset|P|.N r G M P d N S'|S' N d P M G m G r S|G, N
Puriya|Marwa|Early night|N|.N r G M D N r' S'|r' N D N M G r S|G, N
Puriya Dhanashri|Poorvi|Sunset|P|.N r G M P d P N S'|r' N d P M G M r G r S|P, S
Puriya Kalyan|Marwa|Evening|P|.N r G M P D N S'|S' N D P M G r S|G, N
Rageshri|Khamaj|Late night|m|S G m D n S'|S' n D m G m R S|G, n
Ramkali|Bhairav|Early morning|P|S G m P d N S'|S' N d P M P d n d P G m r S|P, S
Shankara|Bilawal|Night|P|S G P N D S'|S' N P N D P G P G S|G, N
Shivranjani|Kafi|Night|P|S R g P D S'|S' D P g R S|P, S
Shree|Poorvi|Sunset|P|S r M P N S'|S' N d P M G r S|r, P
Shuddha Kalyan|Kalyan|Early night|P|S R G P D S'|S' N D P M G R S|G, D
Shuddha Sarang|Kalyan|Midday|P|.N S R M P N S'|S' N D P M P m R S|R, P
Sohini|Marwa|Before dawn|D|S G M D N S'|S' N D G M D M G r S|D, G
Tilak Kamod|Khamaj|Night|P|S R G S R m P D m P S'|S' P D m G S R G S .N S|R, P
Tilang|Khamaj|Night|P|S G m P N S'|S' n P m G S|G, N
Vibhas|Bhairav|Dawn|P|S r G P d S'|S' d P G r S|d, r
Yaman|Kalyan|Early night|N|.N R G M D N S'|S' N D P M G R S|G, N
Yaman Kalyan|Kalyan|Early night|P|.N R G M D N S'|S' N D P M G m G R S|G, N
`.trim().split('\n').map(l => {
  const [name, thaat, time, first, up, down, vadi] = l.split('|');
  return { name, thaat, time, first, up, down, vadi };
});

// Characteristic phrases. A comma is a short pause. Raags without one simply show no pakad
const PAKAD = {
  Asavari: 'R m P, n d P', Bageshri: 'S .n .D S, m D n D, m g R S', Basant: "M d r' S', r' N d P, M G M G", Bhairav: 'S G m P d P, G m r S',
  Bhairavi: 'm g S r S, .d .n S', Bhimpalasi: '.n S m, m g, P m, g m g R S', Bhoopali: 'G R S .D S R G, P G, D P G R S', Bihag: '.N S G m P, G m G, R S',
  'Brindavani Sarang': '.n S R, m R, P m R S', 'Darbari Kanada': 'g R R S, .d .n S R S', Des: 'R m P, n D P, P D P m, G R G S', Deshkar: "S' D P, G P D P, G R S",
  'Gaud Sarang': 'S G R m G, P R S', Hameer: 'S R S, G m D', Hindol: 'S G, M D N D, M G S', Jaijaiwanti: 'R g R S, .n .D .P R', Jaunpuri: 'm P, n d P, d m P g, R m P',
  Kafi: 'S S R R g g m m P', Kamod: 'R P, M P D P, G m P, G m R S', Kedar: 'S m, m P, D P m, P m R S', Khamaj: 'n D, m P D m G', Lalit: '.N r G m, M m G, M G r S',
  Malkauns: 'm g, m d n d, m g S', Marwa: 'D M G r, G M G, r S', 'Miyan Ki Malhar': 'R m R S, .n .P, .m .P .n .D .N S', 'Miyan Ki Todi': '.d .N S r g, r S, M g, r g r S',
  Multani: '.N S M g, P g, r S', Pilu: '.N S g .N S, .P .d .N S', Poorvi: '.N S r G, m G, M G r G r S', 'Puriya Dhanashri': '.N r G, M P, d P, M G, M r G, d M G r S',
  Shankara: "S' N P, N D S' N P, G P G S", Shree: 'S r r S, P M G r, G r r S', Sohini: "S' N D, N D G, M D N S'", 'Tilak Kamod': '.P .N S R G S, R P m G S .N',
  Vibhas: 'd P, G P, G r S', Yaman: '.N R G R S, P M G R S'
};
// The same or closest raga in Carnatic music. "scale" means only the notes match
const CARNATIC = {
  Abhogi: 'Abhogi', 'Ahir Bhairav': 'Chakravakam', Asavari: 'Natabhairavi (scale)', Bairagi: 'Revati', Bhairav: 'Mayamalavagowla', Bhairavi: 'Hanumatodi (scale)', Bhimpalasi: 'Abheri',
  Bhoopali: 'Mohanam', Bihag: 'Behag', 'Brindavani Sarang': 'Brindavana Saranga', Charukeshi: 'Charukesi', 'Darbari Kanada': 'Darbari Kanada', Des: 'Desh', Dhani: 'Udayaravichandrika',
  Durga: 'Shuddha Saveri', Gunkali: 'Karnataka Shuddha Saveri', Hamsadhwani: 'Hamsadhwani', Hindol: 'Sunadavinodini', Jaijaiwanti: 'Dwijavanti', Jaunpuri: 'Natabhairavi (scale)',
  Kafi: 'Kharaharapriya (scale)', Kalavati: 'Valachi', Khamaj: 'Harikambhoji (scale)', Kirwani: 'Keeravani', Madhuvanti: 'Dharmavati (scale)', Malkauns: 'Hindolam', Marwa: 'Gamanashrama (scale)',
  Megh: 'Madhyamavati', 'Miyan Ki Todi': 'Shubhapantuvarali (scale)', 'Nat Bhairav': 'Sarasangi', Patdeep: 'Gowrimanohari (scale)', Pilu: 'Kapi', Poorvi: 'Kamavardhini (scale)',
  'Puriya Dhanashri': 'Kamavardhini (scale)', Shivranjani: 'Shivaranjani', 'Shuddha Kalyan': 'Mohana Kalyani', Sohini: 'Hamsanandi', Yaman: 'Mechakalyani (scale)'
};
