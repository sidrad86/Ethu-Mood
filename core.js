/* Ethu Mood?: core logic (song taste -> venue match + confidence).
   Pure functions, no DOM. Runs in the browser (window.TS) and in Node (module.exports).
   ALL VENUES AND EVENTS BELOW ARE INVENTED SAMPLE DATA for the prototype. */
(function (root) {
  'use strict';

  /* ---------- 1. Song catalogue (stand-in for MusicBrainz / Last.fm tag lookups) ---------- */
  const S = (id, title, artist, tags) => ({ id, title, artist, tags });
  const SONGS = [
    S('titi', 'Tití Me Preguntó', 'Bad Bunny', { reggaeton: .8, trap: .3, 'latin pop': .2 }),
    S('gasolina', 'Gasolina', 'Daddy Yankee', { reggaeton: 1, dancehall: .2 }),
    S('tusa', 'Tusa', 'Karol G & Nicki Minaj', { reggaeton: .8, 'latin pop': .4 }),
    S('quevedo', 'Bzrp Music Sessions, Vol. 52', 'Bizarrap & Quevedo', { trap: .7, reggaeton: .3, 'latin pop': .3 }),
    S('hips', "Hips Don't Lie", 'Shakira', { 'latin pop': .7, pop: .4, reggaeton: .2 }),
    S('despecha', 'Despechá', 'Rosalía', { 'latin pop': .5, reggaeton: .4, flamenco: .3 }),
    S('malamente', 'Malamente', 'Rosalía', { flamenco: .6, trap: .4, 'latin pop': .3 }),
    S('comocamaron', 'Como Camarón', 'Estopa', { rumba: .9, pop: .3, flamenco: .2 }),
    S('bamboleo', 'Bamboléo', 'Gipsy Kings', { rumba: .9, flamenco: .6 }),
    S('borriquito', 'Borriquito', 'Peret', { rumba: 1 }),
    S('vivirmivida', 'Vivir Mi Vida', 'Marc Anthony', { salsa: .9, 'latin pop': .3 }),
    S('lavidaescarnaval', 'La vida es un carnaval', 'Celia Cruz', { salsa: 1 }),
    S('propuesta', 'Propuesta Indecente', 'Romeo Santos', { bachata: 1 }),
    S('standbyme', 'Stand By Me', 'Prince Royce', { bachata: 1 }),
    S('comotevoy', 'Cómo te voy a olvidar', 'Los Ángeles Azules', { cumbia: 1 }),
    S('temperature', 'Temperature', 'Sean Paul', { dancehall: 1, reggaeton: .2 }),
    S('essence', 'Essence', 'Wizkid ft. Tems', { afrobeats: 1, 'r&b': .3 }),
    S('lastlast', 'Last Last', 'Burna Boy', { afrobeats: 1 }),
    S('onedance', 'One Dance', 'Drake', { afrobeats: .5, dancehall: .4, 'r&b': .4, 'hip hop': .3 }),
    S('isthislove', 'Is This Love', 'Bob Marley & The Wailers', { reggae: 1 }),
    S('humble', 'HUMBLE.', 'Kendrick Lamar', { 'hip hop': 1, trap: .3 }),
    S('juicy', 'Juicy', 'The Notorious B.I.G.', { 'hip hop': 1, '90s': .6 }),
    S('crazyinlove', 'Crazy in Love', 'Beyoncé', { 'r&b': .8, pop: .4 }),
    S('rehab', 'Rehab', 'Amy Winehouse', { soul: .8, jazz: .3, 'r&b': .3 }),
    S('superstition', 'Superstition', 'Stevie Wonder', { funk: .9, soul: .5 }),
    S('september', 'September', 'Earth, Wind & Fire', { funk: .7, disco: .6, soul: .4 }),
    S('stayinalive', "Stayin' Alive", 'Bee Gees', { disco: 1 }),
    S('lefreak', 'Le Freak', 'Chic', { disco: .9, funk: .5 }),
    S('feelinggood', 'Feeling Good', 'Nina Simone', { jazz: .6, soul: .7 }),
    S('sowhat', 'So What', 'Miles Davis', { jazz: 1 }),
    S('onemoretime', 'One More Time', 'Daft Punk', { house: .9, disco: .5, electro: .3 }),
    S('levels', 'Levels', 'Avicii', { house: .8, electro: .5, pop: .2 }),
    S('nanana', '(It Goes Like) Nanana', 'Peggy Gou', { house: .9, disco: .3 }),
    S('dance', 'D.A.N.C.E.', 'Justice', { electro: .8, house: .4 }),
    S('praise', 'Praise You', 'Fatboy Slim', { house: .6, electro: .5 }),
    S('doppler', 'Doppler', 'Charlotte de Witte', { techno: 1 }),
    S('hypnotized', 'Hypnotized', 'Amelie Lens', { techno: 1 }),
    S('gravity', 'Gravity', 'Boris Brejcha', { techno: .8, house: .3, electro: .3 }),
    S('holdcolour', 'Hold Your Colour', 'Pendulum', { 'drum and bass': 1, rock: .2 }),
    S('levitating', 'Levitating', 'Dua Lipa', { pop: .8, disco: .5 }),
    S('blinding', 'Blinding Lights', 'The Weeknd', { synthpop: .6, pop: .6, '80s': .4 }),
    S('justdance', 'Just Dance', 'Lady Gaga', { pop: .8, synthpop: .3 }),
    S('vogue', 'Vogue', 'Madonna', { pop: .6, house: .5, '90s': .5 }),
    S('iwanna', 'I Wanna Dance with Somebody', 'Whitney Houston', { pop: .7, '80s': .8 }),
    S('takeonme', 'Take On Me', 'a-ha', { synthpop: .8, '80s': 1 }),
    S('justcantget', "Just Can't Get Enough", 'Depeche Mode', { synthpop: .9, '80s': .8 }),
    S('themodel', 'The Model', 'Kraftwerk', { electro: .8, synthpop: .6 }),
    S('teenspirit', 'Smells Like Teen Spirit', 'Nirvana', { rock: .7, '90s': .8 }),
    S('wonderwall', 'Wonderwall', 'Oasis', { 'indie rock': .5, rock: .5, '90s': .9 }),
    S('song2', 'Song 2', 'Blur', { 'indie rock': .5, rock: .6, '90s': .7 }),
    S('lastnite', 'Last Nite', 'The Strokes', { 'indie rock': 1 }),
    S('dowanna', 'Do I Wanna Know?', 'Arctic Monkeys', { 'indie rock': .9, rock: .4 }),
    S('dancefloor', 'I Bet You Look Good on the Dancefloor', 'Arctic Monkeys', { 'indie rock': 1, punk: .2 }),
    S('lessiknow', 'The Less I Know the Better', 'Tame Impala', { 'indie rock': .7, pop: .4, disco: .2 }),
    S('blitzkrieg', 'Blitzkrieg Bop', 'Ramones', { punk: 1 }),
    S('backinblack', 'Back in Black', 'AC/DC', { rock: 1, metal: .2 }),
    S('entersandman', 'Enter Sandman', 'Metallica', { metal: 1 }),
    S('umbrella', 'Umbrella', 'Rihanna', { pop: .6, 'r&b': .6 })
  ];

  /* Neighbouring genres: a reggaeton fan should still get some credit for latin pop. [a, b, similarity] */
  const RELATED = [
    ['reggaeton', 'latin pop', .5], ['reggaeton', 'dancehall', .4], ['reggaeton', 'trap', .3],
    ['afrobeats', 'dancehall', .4], ['afrobeats', 'r&b', .3], ['reggae', 'dancehall', .5],
    ['house', 'disco', .5], ['house', 'techno', .4], ['house', 'electro', .4], ['techno', 'electro', .4],
    ['disco', 'funk', .5], ['funk', 'soul', .5], ['soul', 'r&b', .5], ['jazz', 'soul', .4],
    ['hip hop', 'r&b', .4], ['hip hop', 'trap', .5],
    ['salsa', 'bachata', .4], ['salsa', 'latin pop', .3], ['cumbia', 'salsa', .3], ['cumbia', 'reggaeton', .2],
    ['rumba', 'flamenco', .5], ['flamenco', 'latin pop', .2],
    ['indie rock', 'rock', .5], ['rock', 'punk', .4], ['rock', 'metal', .3], ['indie rock', '90s', .2],
    ['pop', 'synthpop', .4], ['synthpop', '80s', .4], ['80s', 'pop', .3], ['electro', 'synthpop', .3],
    ['drum and bass', 'electro', .4], ['drum and bass', 'techno', .2]
  ];

  /* ---------- 2. Evidence kinds: reliability weight and how fast each goes stale ---------- */
  const KIND = {
    event:     { label: 'Event listing',        w: .90, half: 14,  desc: 'Named DJ/band on a dated listing' },
    flyer:     { label: 'Venue flyer / post',   w: .80, half: 10,  desc: 'Venue-submitted flyer, read by OCR + LLM' },
    recurring: { label: 'Recurring night',      w: .70, half: 28,  desc: 'Same night seen several weeks running' },
    checkin:   { label: 'User tag',             w: .50, half: 7,   desc: 'Users tagged the music on a visit' },
    review:    { label: 'Review mentions',      w: .30, half: 60,  desc: 'Music words in Places reviews (derived tags only)' },
    osmtag:    { label: 'OpenStreetMap tag',    w: .25, half: 365, desc: 'A mapper added live_music=yes' },
    name:      { label: 'Name hint',            w: .15, half: 365, desc: 'Music word in the venue name, e.g. "Latin Club"' },
    listen:    { label: 'Heard on site',        w: .35, half: 3,   desc: 'Someone recorded a few seconds near the venue; only tempo and loudness numbers are kept' },
    osm:       { label: 'OpenStreetMap category', w: .10, half: 365, desc: 'Only knows "bar" or "nightclub"' }
  };
  const NIGHT_KINDS = ['event', 'flyer', 'recurring', 'checkin', 'listen'];
  const AGE = { event: 2, flyer: 3, recurring: 6, checkin: 9, review: 40, osm: 200, osmtag: 0, name: 0 };

  /* ---------- 3. Sample venues (invented) ---------- */
  const E = (kind, text, tags, o) => Object.assign({ kind, text, tags, age: AGE[kind] }, o || {});
  const OSM_BAR = E('osm', 'Tagged amenity=bar', { pop: .4, rock: .2, 'indie rock': .2 });
  const OSM_PUB = E('osm', 'Tagged amenity=pub', { rock: .4, pop: .3, 'indie rock': .3 });
  const OSM_CLUB = E('osm', 'Tagged amenity=nightclub', { pop: .5, house: .4, reggaeton: .3, 'latin pop': .3 });
  const OSM_LIVE = E('osm', 'Tagged amenity=music_venue', { rock: .3, 'indie rock': .3, pop: .2 });

  const V = (id, name, hood, type, lat, lon, ev, open) => ({ id, name, hood, type, lat, lon, ev, open });
  const VENUES = [
    V('v1', 'La Bodega Rumbera', 'El Raval', 'Bar', 41.3800, 2.1695, [
      OSM_BAR,
      E('review', 'Reviews mention "rumba", "guitarras", "salsa"', { rumba: .8, salsa: .3, flamenco: .3 }),
      E('recurring', 'Live rumba jam, Wed and Thu', { rumba: 1, flamenco: .4 }, { dows: [3, 4] })]),
    V('v2', 'Sala Calor', 'Barri Gòtic', 'Club', 41.3822, 2.1768, [
      OSM_CLUB,
      E('review', 'Reviews mention "perreo", "reggaeton", "latino"', { reggaeton: .9, 'latin pop': .4 }),
      E('event', 'Perreo Total with DJ Xela (on 3 listing sites)', { reggaeton: 1, dancehall: .4, 'latin pop': .3 }, { dows: [4, 5, 6] }),
      E('flyer', 'Wednesday Latin Hits', { 'latin pop': 1, reggaeton: .6, bachata: .3 }, { dows: [3] })], [3, 4, 5, 6]),
    V('v3', 'Born Vinyl Club', 'El Born', 'Dance bar', 41.3855, 2.1825, [
      OSM_BAR,
      E('review', 'Reviews mention "funk", "soul", "discoteca clásica"', { disco: .7, funk: .6, soul: .4 }),
      E('recurring', 'Funk and disco vinyl night', { disco: 1, funk: .8, soul: .4 }, { dows: [4, 5, 6] }),
      E('flyer', 'Soul Tuesdays, vinyl only', { soul: 1, funk: .5, jazz: .3, 'r&b': .3 }, { dows: [2] })]),
    V('v4', 'Mar Blau Beach Club', 'Port Olímpic', 'Beach club', 41.3880, 2.1985, [
      OSM_CLUB,
      E('review', 'Reviews mention "house", "terraza", "comercial"', { house: .7, pop: .5 }),
      E('event', 'House sunset sessions with DJ Mirall', { house: 1, disco: .4, electro: .2 }, { dows: [5, 6] }),
      E('recurring', 'Sunday beach DJ', { house: .8, pop: .4 }, { dows: [0] })], [4, 5, 6, 0]),
    V('v5', 'Nau Bunker', 'Poblenou', 'Techno club', 41.4010, 2.1975, [
      OSM_CLUB,
      E('review', 'Reviews mention "techno", "oscuro", "sonido potente"', { techno: 1, electro: .4 }),
      E('event', 'Warehouse techno, 3 DJs listed', { techno: 1, electro: .3, house: .2 }, { dows: [5, 6] }),
      E('recurring', 'Industrial and EBM Thursdays', { techno: .8, electro: .6, synthpop: .3 }, { dows: [4] })], [4, 5, 6]),
    V('v6', 'Sala Pallars Live', 'Poblenou', 'Live music venue', 41.3995, 2.1945, [
      OSM_LIVE,
      E('review', 'Reviews mention "bandas", "garage", "indie"', { 'indie rock': .7, punk: .3 }),
      E('event', 'Indie and garage gig, 3 bands', { 'indie rock': 1, rock: .5 }, { dows: [2, 5] })]),
    V('v7', 'El Vermut Elèctric', 'Gràcia', 'Bar', 41.4035, 2.1570, [
      OSM_BAR,
      E('review', 'Reviews mention "80s", "90s", "rock", "indie"', { '80s': .5, '90s': .5, 'indie rock': .5, rock: .4 }),
      E('recurring', '80s and 90s pop-rock vinyl', { '80s': 1, '90s': .8, pop: .4, rock: .4 }, { dows: [4] }),
      E('checkin', 'Users tagged "britpop"', { 'indie rock': .8, '90s': .6 }, { dows: [5] })]),
    V('v8', 'Bar Fira', 'Gràcia', 'Bar', 41.4020, 2.1565, [
      OSM_BAR,
      E('review', 'Reviews mention "hip hop", "buen rollo"', { 'hip hop': .6, 'r&b': .3 }),
      E('flyer', 'Boom-bap Tuesdays, freestyle cypher', { 'hip hop': 1, 'r&b': .3 }, { dows: [2] })]),
    V('v9', 'Cocktail Lab 41', 'Eixample', 'Cocktail bar', 41.3890, 2.1600, [
      OSM_BAR,
      E('review', 'Reviews mention "jazz", "tranquilo"', { jazz: .7, soul: .3 }),
      E('recurring', 'Live jazz trio', { jazz: 1, soul: .4 }, { dows: [2, 3] })]),
    V('v10', 'Casa Son', 'Sant Antoni', 'Dance bar', 41.3785, 2.1610, [
      OSM_BAR,
      E('review', 'Reviews mention "salsa", "clases", "bailar"', { salsa: .8, bachata: .4, cumbia: .2 }),
      E('event', 'Salsa social and bachata, DJ Candela', { salsa: 1, bachata: .6, 'latin pop': .2 }, { dows: [2, 4, 6] })]),
    V('v11', 'Bar Mambo Sec', 'Poble Sec', 'Dance bar', 41.3745, 2.1635, [
      OSM_BAR,
      E('review', 'Reviews mention "bachata", "salsa"', { bachata: .7, salsa: .5 }),
      E('recurring', 'Bachata nights', { bachata: 1, salsa: .4, 'latin pop': .3 }, { dows: [4, 5] })]),
    V('v12', 'Terrassa Castell', 'Montjuïc', 'Rooftop', 41.3680, 2.1560, [
      OSM_BAR,
      E('review', 'Reviews mention "house", "atardecer"', { house: .5, disco: .4 }),
      E('event', 'Sunset house and disco', { house: .9, disco: .8 }, { dows: [6] })], [5, 6, 0]),
    V('v13', 'Punk i Cervesa', 'Sants', 'Pub', 41.3750, 2.1395, [
      OSM_PUB,
      E('review', 'Reviews mention "punk", "conciertos"', { punk: .7, rock: .5 }),
      E('recurring', 'Punk and hardcore gigs', { punk: 1, rock: .5, metal: .3 }, { dows: [5, 6] })]),
    V('v14', 'Pub Estudiants', 'Les Corts', 'Pub', 41.3875, 2.1310, [
      OSM_PUB,
      E('review', 'Reviews mention "música variada"', { pop: .4, '80s': .3, '90s': .3 }, { age: 90 })]),
    V('v15', 'Lounge Sarrià', 'Sarrià', 'Lounge bar', 41.4000, 2.1200, [
      E('osm', 'Tagged amenity=bar', { pop: .4, 'r&b': .3, house: .2 })]),
    V('v16', 'Afrobeat Corner', 'Sagrada Família', 'Dance bar', 41.4045, 2.1745, [
      OSM_BAR,
      E('review', 'Reviews mention "afrobeats", "dancehall"', { afrobeats: .7, dancehall: .3 }),
      E('event', 'Afrobeats night, DJ Kofi B', { afrobeats: 1, dancehall: .3, 'r&b': .3 }, { dows: [2, 5] })]),
    V('v17', 'Dancehall Sun', 'Glòries', 'Bar', 41.4035, 2.1895, [
      OSM_BAR,
      E('review', 'Reviews mention "reggae", "dancehall"', { reggae: .6, dancehall: .6 }),
      E('recurring', 'Dancehall and reggae selector', { dancehall: 1, reggae: .6, afrobeats: .4 }, { dows: [3, 5] })]),
    V('v18', 'Chiringuito Mestral', 'Barceloneta', 'Beach bar', 41.3780, 2.1905, [
      OSM_BAR,
      E('review', 'Reviews mention "latino", "reggaeton", "house"', { 'latin pop': .5, reggaeton: .4, house: .3 }),
      E('recurring', 'Beach DJ sets, latin and deep house', { 'latin pop': .6, reggaeton: .5, house: .6 }, { dows: [6, 0], age: 12 })]),
    V('v19', 'La Cova 80', 'El Raval', 'Club', 41.3770, 2.1700, [
      OSM_CLUB,
      E('review', 'Reviews mention "80s", "synth", "new wave"', { '80s': .8, synthpop: .5, pop: .3 }),
      E('event', 'Synthwave and new wave night', { synthpop: 1, '80s': .9, electro: .3 }, { dows: [5] })], [4, 5, 6]),
    V('v20', 'Funk Garage', 'El Raval', 'Live music bar', 41.3810, 2.1668, [
      OSM_BAR,
      E('review', 'Reviews mention "funk", "banda en vivo"', { funk: .7, soul: .5 }),
      E('recurring', 'Live funk band', { funk: 1, soul: .6, disco: .3 }, { dows: [3] })]),
    V('v21', 'Eixample Noir', 'Eixample', 'Club', 41.3955, 2.1655, [
      OSM_CLUB,
      E('review', 'Reviews mention "house", "electro"', { house: .6, electro: .5 }),
      E('flyer', 'House and electro, resident DJs', { house: .9, electro: .7, techno: .3 }, { dows: [5, 6] })], [4, 5, 6]),
    V('v22', 'Cumbia Palace', "L'Hospitalet", 'Dance hall', 41.3605, 2.1005, [
      E('osm', 'Tagged amenity=nightclub', { pop: .3, 'latin pop': .4 }),
      E('review', 'Reviews mention "cumbia", "salsa"', { cumbia: .8, salsa: .5 }),
      E('event', 'Cumbia, salsa and reggaeton, live band', { cumbia: 1, salsa: .6, reggaeton: .4 }, { dows: [5, 6] })], [5, 6]),
    V('v23', 'Rock Mar', 'Badalona', 'Pub', 41.4450, 2.2450, [
      OSM_PUB,
      E('review', 'Reviews mention "metal", "rock"', { metal: .6, rock: .7 }),
      E('recurring', 'Metal and hard rock covers', { metal: .9, rock: .8 }, { dows: [5, 6] })]),
    V('v24', 'Playa Disco Bogatell', 'Bogatell', 'Beach club', 41.3965, 2.2060, [
      OSM_CLUB,
      E('review', 'Reviews mention "comercial", "playa"', { pop: .6, house: .4, reggaeton: .3 }, { age: 100 })], [4, 5, 6, 0]),
    V('v25', 'Sala Bass Line', 'Poblenou', 'Club', 41.4065, 2.2020, [
      OSM_CLUB,
      E('review', 'Reviews mention "drum and bass", "jungle"', { 'drum and bass': .7, electro: .4 }),
      E('event', 'Drum and bass night, 4 MCs/DJs', { 'drum and bass': 1, electro: .3 }, { dows: [5] }),
      E('recurring', 'Jungle and breaks', { 'drum and bass': .8, electro: .3 }, { dows: [4] })], [4, 5, 6]),
    V('v26', 'La Cantina Mestissa', 'El Raval', 'Bar', 41.3815, 2.1700, [
      OSM_BAR,
      E('review', 'Reviews mention "afrobeats", "reggaeton", "hip hop"', { afrobeats: .5, reggaeton: .5, 'hip hop': .4 }),
      E('checkin', 'Users tagged "mixed urban"', { reggaeton: .5, 'hip hop': .5, afrobeats: .4 }, { dows: [2, 4] })])
  ];

  /* ---------- 3b. Real venues from OpenStreetMap (venues.json, built by fetch_osm.py) ---------- */
  const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

  const OSM_LABEL = { bar: 'Bar', pub: 'Pub', nightclub: 'Club', music_venue: 'Live music venue', biergarten: 'Beer garden', dance: 'Dance venue' };
  const OSM_PRIOR = {
    bar: { pop: .4, rock: .2, 'indie rock': .2 },
    pub: { rock: .4, pop: .3, 'indie rock': .3 },
    nightclub: { pop: .5, house: .4, reggaeton: .3, 'latin pop': .3 },
    music_venue: { rock: .3, 'indie rock': .3, pop: .2 },
    biergarten: { pop: .4, rock: .2 },
    dance: { salsa: .3, bachata: .3, 'latin pop': .3, pop: .2 }
  };
  // Music words in a venue name (matched on accent-stripped lowercase). Weak evidence by design.
  const NAME_HINTS = [
    [/\b(latin[oa]?|caribe|caliente|salsa|salsoteca|bachata|cubano|cuba|havana|habana|mambo|tropical)\b/, { salsa: .7, bachata: .5, 'latin pop': .5, reggaeton: .3 }, 'latin music'],
    [/\b(reggaeton|perreo)\b/, { reggaeton: 1, 'latin pop': .4 }, 'reggaeton'],
    [/\b(reggae|dancehall|rasta|marley)\b/, { reggae: 1, dancehall: .6 }, 'reggae'],
    [/\b(afro|afrobeats?)\b/, { afrobeats: 1, dancehall: .3 }, 'afrobeats'],
    [/\b(hip ?hop|rap)\b/, { 'hip hop': 1, trap: .3, 'r&b': .3 }, 'hip hop'],
    [/\b(jazz|blues|swing)\b/, { jazz: 1, soul: .3 }, 'jazz'],
    [/\b(soul|funk|motown)\b/, { soul: .8, funk: .8, disco: .3 }, 'soul and funk'],
    [/\b(disco|discoteca)\b/, { disco: .8, pop: .4, house: .3 }, 'disco'],
    [/\b(techno|electro|electronic|underground|rave)\b/, { techno: .8, electro: .6, house: .4 }, 'electronic music'],
    [/\b(rock|rockers?|rocknroll)\b/, { rock: .8, 'indie rock': .3 }, 'rock'],
    [/\b(metal|heavy)\b/, { metal: .9, rock: .5 }, 'metal'],
    [/\b(punk)\b/, { punk: 1, rock: .4 }, 'punk'],
    [/\b(indie)\b/, { 'indie rock': 1, rock: .3 }, 'indie'],
    [/\b(flamenco|tablao|rumba|gitano|gipsy|gypsy)\b/, { flamenco: .8, rumba: .8 }, 'flamenco and rumba'],
    [/\b(karaoke)\b/, { pop: .7, '80s': .3, '90s': .3 }, 'karaoke'],
    [/\b(80s|90s|retro|vintage|vinyl|vinil)\b/, { '80s': .6, '90s': .6, pop: .4, disco: .3 }, 'retro music'],
    [/\b(irish)\b/, { rock: .5, pop: .4, 'indie rock': .3 }, 'an Irish pub']
  ];

  /* One compact OSM record -> venue with evidence */
  function fromOsm(r) {
    const ev = [E('osm', 'Tagged ' + (r.kind === 'dance' ? 'leisure=dance' : 'amenity=' + r.kind), OSM_PRIOR[r.kind] || {}, { age: 0 })];
    if (r.live) ev.push(E('osmtag', 'Tagged live_music=yes', { rock: .4, 'indie rock': .4, pop: .3, jazz: .2, flamenco: .2 }));
    const n = norm(r.name);
    for (const [re, tags, label] of NAME_HINTS) if (re.test(n)) ev.push(E('name', 'Name suggests ' + label, tags));
    return { id: r.id, name: r.name, hood: r.street || '', type: OSM_LABEL[r.kind] || 'Bar', lat: r.lat, lon: r.lon, open: r.open, ig: r.ig, ev };
  }
  const fromOsmAll = records => records.map(fromOsm);

  /* ---------- 4. Maths ---------- */

  function normalize(v) {
    let n = 0; for (const k in v) n += v[k] * v[k];
    n = Math.sqrt(n); const out = {};
    if (!n) return out;
    for (const k in v) out[k] = v[k] / n;
    return out;
  }
  function expand(v) {
    const out = Object.assign({}, v);
    for (const [a, b, s] of RELATED) {
      if (v[a]) out[b] = (out[b] || 0) + v[a] * s;
      if (v[b]) out[a] = (out[a] || 0) + v[b] * s;
    }
    return normalize(out);
  }
  function cosine(a, b) {
    let d = 0; for (const k in a) if (b[k]) d += a[k] * b[k];
    return d;
  }
  function haversineKm(lat1, lon1, lat2, lon2) {
    const r = Math.PI / 180, dLat = (lat2 - lat1) * r, dLon = (lon2 - lon1) * r;
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * r) * Math.cos(lat2 * r) * Math.sin(dLon / 2) ** 2;
    return 12742 * Math.asin(Math.sqrt(a));
  }

  /* ---------- 5. Public API ---------- */
  function searchSongs(q, excludeIds) {
    const toks = norm(q).split(/\s+/).filter(Boolean);
    if (!toks.length) return [];
    const ex = new Set(excludeIds || []);
    return SONGS.filter(s => !ex.has(s.id) && toks.every(t => norm(s.title + ' ' + s.artist).includes(t))).slice(0, 6);
  }

  function tasteVector(ids, extra) {
    const sum = {};
    for (const t of extra || []) for (const k in t) sum[k] = (sum[k] || 0) + t[k];
    for (const id of ids) {
      const s = SONGS.find(x => x.id === id);
      if (s) for (const k in s.tags) sum[k] = (sum[k] || 0) + s.tags[k];
    }
    const raw = normalize(sum);
    const top = Object.entries(raw).sort((a, b) => b[1] - a[1]).slice(0, 4).map(e => e[0]);
    return { raw, vec: expand(raw), top };
  }

  const isoOf = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  function dayInfo(now, offset) {
    const d = new Date(now.getTime()); d.setDate(d.getDate() + offset);
    return { offset, dow: d.getDay(), date: d.getDate(), month: d.getMonth(), iso: isoOf(d) };
  }
  function dayList(now) {
    const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    return Array.from({ length: 7 }, (_, i) => {
      const d = dayInfo(now, i);
      return Object.assign(d, { label: i === 0 ? 'Tonight' : WD[d.dow] + ' ' + d.date, short: WD[d.dow] });
    });
  }

  const strength = ev => {
    const k = KIND[ev.kind];
    return k.w * (ev.q == null ? 1 : ev.q) * Math.pow(.5, ev.age / k.half);
  };
  // Evidence can be tied to one calendar date (`dates`), a weekday (`dows`), or neither (general reputation)
  const isNight = e => !!(e.dates || e.dows);
  const appliesOn = (ev, day) => ev.dates ? ev.dates.includes(day.iso) : ev.dows ? ev.dows.includes(day.dow) : true;

  /* Score one venue for one night. `day` is { dow, iso } (a bare weekday number also works). Null if closed. */
  function scoreVenue(venue, taste, day) {
    if (typeof day === 'number') day = { dow: day, iso: '' };
    if (venue.open && !venue.open.includes(day.dow)) return null;
    const ev = venue.ev.filter(e => appliesOn(e, day));
    const hasNight = ev.some(e => NIGHT_KINDS.includes(e.kind) && isNight(e));
    const damp = hasNight ? .35 : 1;  // a dated night outranks the venue's general reputation

    // Blend the evidence into one tag vector for THIS night
    const blend = {}; let tot = 0;
    for (const e of ev) {
      const f = strength(e) * (isNight(e) ? 1 : damp);
      tot += f;
      for (const k in e.tags) blend[k] = (blend[k] || 0) + f * e.tags[k];
    }
    for (const k in blend) blend[k] /= tot || 1;
    const nightVec = expand(blend);
    const match = Math.max(0, cosine(taste.vec, nightVec));

    // Confidence = noisy-OR over independent evidence: 1 - prod(1 - strength)
    let miss = 1;
    for (const e of ev) miss *= 1 - strength(e);
    const conf = 1 - miss;

    const evidence = ev.map(e => ({
      kind: e.kind, label: KIND[e.kind].label, text: e.text, age: e.age,
      strength: strength(e), night: isNight(e), src: e.src || '', url: e.url || '', dates: e.dates || null, dows: e.dows || null
    })).sort((a, b) => b.strength - a.strength);
    const lead = evidence.find(e => e.night) || evidence.find(e => e.kind !== 'osm') || evidence[0];

    const maxTag = Math.max(...Object.values(blend), 1e-9);
    const tags = Object.entries(blend).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k, w]) => [k, w / maxTag]);

    return { venue, match, conf, rank: match * (.3 + .7 * conf), tags, evidence, lead };
  }

  const CONF_STEPS = { confirmed: .75, likely: .45 };
  function confLabel(c) { return c >= CONF_STEPS.confirmed ? 'confirmed' : c >= CONF_STEPS.likely ? 'likely' : 'guess'; }

  const MIN_MATCH = .2;
  function search(opts) {
    const { songIds, loc, radiusKm, offset, now } = opts;
    const venues = opts.venues || VENUES;
    const taste = tasteVector(songIds, opts.extra);
    const day = dayInfo(now || new Date(), offset || 0);
    const out = { taste, day, results: [], inRange: [], closed: 0, weak: 0 };
    for (const v of venues) {
      const dist = haversineKm(loc.lat, loc.lon, v.lat, v.lon);
      if (dist > radiusKm) continue;
      out.inRange.push({ venue: v, dist });
      const s = scoreVenue(v, taste, day);
      if (!s) { out.closed++; continue; }
      if (s.match < MIN_MATCH) { out.weak++; continue; }
      s.dist = dist; s.level = confLabel(s.conf);
      out.results.push(s);
    }
    // Equal scores are common with thin data (many identical bars): the closer one wins
    out.results.sort((a, b) => b.rank - a.rank || a.dist - b.dist);
    return out;
  }

  /* ---------- 6. Events: genre mapping, venue matching, flyer + file import ---------- */
  // Event genres are richer than venue names, so "house" or "trance" are safe words here.
  const GENRE_EXTRA = [
    [/\b(tech ?house|deep house|progressive house|afro ?house|house|garage|edm)\b/, { house: 1, electro: .3 }, 'house'],
    [/\b(minimal|melodic techno|hard techno|acid|industrial|ebm)\b/, { techno: .9, electro: .5 }, 'techno'],
    [/\b(trance|psytrance|hardstyle)\b/, { electro: .8, techno: .5 }, 'trance'],
    [/\b(drum ?(and|&|n) ?bass|dnb|jungle|breakbeat|breaks)\b/, { 'drum and bass': 1, electro: .3 }, 'drum and bass'],
    [/\b(amapiano|afro ?beats?|afro)\b/, { afrobeats: 1, house: .2 }, 'afrobeats'],
    [/\b(dembow|urbano|latin urban|latin trap)\b/, { reggaeton: .8, 'latin pop': .6, trap: .3 }, 'urbano'],
    [/\b(trap|drill)\b/, { trap: 1, 'hip hop': .5 }, 'trap'],
    [/\b(r&b|rnb|r ?n ?b)\b/, { 'r&b': 1, soul: .3 }, 'r&b'],
    [/\b(pop|top 40|commercial|comercial|hits|mainstream)\b/, { pop: 1 }, 'pop'],
    [/\b(electronica|electronic|electro)\b/, { electro: 1, house: .3, techno: .3 }, 'electronic']
  ];
  const GENRE_HINTS = NAME_HINTS.concat(GENRE_EXTRA);

  function hintTags(text, hints) {
    const n = norm(text), tags = {}, why = [];
    for (const [re, t, label] of hints) if (re.test(n)) {
      why.push(label);
      for (const k in t) tags[k] = Math.max(tags[k] || 0, t[k]);
    }
    return { tags, why };
  }

  const STOP = new Set(['bar', 'club', 'sala', 'discoteca', 'disco', 'the', 'el', 'la', 'las', 'los', 'de', 'del', 'dels', 'les', 'l', 'cafe', 'pub', 'restaurant', 'bcn', 'barcelona']);
  const nameKey = s => norm(s).replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, ' ').split(' ').filter(t => t && !STOP.has(t)).join(' ');
  function dice(a, b) {
    if (a === b) return 1;
    if (a.length < 2 || b.length < 2) return 0;
    const bg = s => { const m = new Map(); for (let i = 0; i < s.length - 1; i++) { const g = s.slice(i, i + 2); m.set(g, (m.get(g) || 0) + 1); } return m; };
    const A = bg(a), B = bg(b); let inter = 0;
    for (const [g, c] of A) inter += Math.min(c, B.get(g) || 0);
    return 2 * inter / (a.length + b.length - 2);
  }
  const hash = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); };

  /* Match an event's venue (name, optional coordinates) to a venue in the list. Returns { venue, score, maybe? } or null. */
  function makeMatcher(venues) {
    const items = venues.map(v => ({ v, n: nameKey(v.name) })).filter(i => i.n).map(i => Object.assign(i, { t: i.n.split(' ') }));
    // Rare words ("jamboree") say more about identity than common ones ("jazz"), so weight words by rarity
    const df = new Map();
    for (const it of items) for (const t of new Set(it.t)) df.set(t, (df.get(t) || 0) + 1);
    const idf = t => Math.log((items.length + 1) / ((df.get(t) || 0) + 1)) + 1;
    const tokDice = (A, B) => {
      const sa = new Set(A), sb = new Set(B); let shared = 0, wa = 0, wb = 0;
      for (const t of sa) { const w = idf(t); wa += w; if (sb.has(t)) shared += w; }
      for (const t of sb) wb += idf(t);
      return wa + wb ? 2 * shared / (wa + wb) : 0;
    };
    return function match(name, lat, lon) {
      const n = nameKey(name);
      if (!n) return null;
      const qt = n.split(' ');
      let best = null, second = 0;
      for (const it of items) {
        let s = Math.max(dice(n, it.n), tokDice(qt, it.t));
        if (lat != null && lon != null) {
          const d = haversineKm(lat, lon, it.v.lat, it.v.lon);
          if (d <= .2) s += .15; else if (d > 1.5) s -= .3;
        }
        if (!best || s > best.score) { second = best ? best.score : 0; best = { venue: it.v, score: s }; }
        else if (s > second) second = s;
      }
      if (!best) return null;
      // Several equally good names (OSM has three "Bar La Cantonada") is ambiguous, not a match
      const margin = best.score - second;
      if ((best.score >= .8 && margin >= .05) || (best.score >= .7 && margin >= .15)) return best;
      return best.score >= .65 ? Object.assign({ maybe: true }, best) : null;
    };
  }

  /* Normalised event -> evidence record, or null when no music style could be recognised */
  function eventEvidence(e, now) {
    const { tags } = hintTags((e.genres || []).join(' ; ') + ' ; ' + (e.title || ''), GENRE_HINTS);
    if (!Object.keys(tags).length) return null;
    const since = new Date(e.added || e.fetched || now);
    const ev = {
      kind: e.kind === 'flyer' ? 'flyer' : 'event',
      text: (e.title || (e.artists || []).join(', ') || 'Event') + (e.source ? ' (' + e.source + ')' : ''),
      tags, age: Math.max(0, Math.round((now - since) / 864e5)),
      src: e.source || '', url: /^https:\/\//.test(e.url || '') ? e.url : ''
    };
    if (e.date) ev.dates = [e.date]; else if (e.dow != null) ev.dows = [e.dow]; else return null;
    ev.key = hash([ev.kind, e.source || '', nameKey((e.venue && e.venue.name) || ''), e.date || 'd' + e.dow, nameKey(e.title || '')].join('|'));
    return ev;
  }
  function addEvidence(venue, ev) {
    if (venue.ev.some(x => x.key && x.key === ev.key)) return false;
    venue.ev.push(ev); return true;
  }

  /* Attach events to venues (mutates `venues`; may append stub venues for unmatched events that have coordinates). */
  function applyEvents(venues, events, now, matcher) {
    const match = matcher || makeMatcher(venues);
    const byId = new Map(venues.map(v => [v.id, v]));
    const stubs = new Map();
    const st = { total: events.length, matched: 0, created: 0, duplicates: 0, unmatched: [], noGenre: [] };
    for (const e of events) {
      const ev = eventEvidence(e, now);
      if (!ev) { st.noGenre.push(e); continue; }
      const vn = e.venue || {};
      let venue = vn.venueId ? byId.get(vn.venueId) : null, maybe = null;
      if (!venue) {
        const m = match(vn.name || '', vn.lat, vn.lon);
        if (m && !m.maybe) venue = m.venue; else if (m) maybe = m;
      }
      if (!venue && vn.lat != null && vn.lon != null && vn.name) {
        const k = nameKey(vn.name);
        if (!stubs.has(k)) {
          const stub = { id: 'ev-' + hash(k), name: vn.name, hood: '', type: 'Club', lat: vn.lat, lon: vn.lon, ev: [], fromEvents: true };
          stubs.set(k, stub); venues.push(stub); byId.set(stub.id, stub); st.created++;
        }
        venue = stubs.get(k);
      }
      if (!venue) { st.unmatched.push({ event: e, suggest: maybe ? maybe.venue : null }); continue; }
      if (addEvidence(venue, ev)) st.matched++; else st.duplicates++;
    }
    return st;
  }

  /* ----- flyer reading (the model's reply is untrusted: validate everything) ----- */
  const DOW_NAMES = { sunday: 0, domingo: 0, diumenge: 0, monday: 1, lunes: 1, dilluns: 1, tuesday: 2, martes: 2, dimarts: 2, wednesday: 3, miercoles: 3, dimecres: 3, thursday: 4, jueves: 4, dijous: 4, friday: 5, viernes: 5, divendres: 5, saturday: 6, sabado: 6, dissabte: 6 };
  function flyerPrompt(todayIso) {
    return 'You are reading a photo or poster for a bar, club or event in Barcelona. Today is ' + todayIso + '.\n' +
      'List every event or recurring night shown. Reply with ONLY a JSON array, no other text. Each item:\n' +
      '{"venue": string, "title": string, "date": "YYYY-MM-DD", "weekday": "Monday".."Sunday", "genres": [music styles, lowercase], "artists": [DJ or band names]}\n' +
      'Rules: use "" for anything the flyer does not state, and never guess a venue or a music style. ' +
      'If the year is missing, pick the year that makes the date the next upcoming one. ' +
      'Use "weekday" (and leave "date" empty) only for repeating nights such as "every Friday". Ignore prices and sponsors.';
  }
  function extractJson(text) {
    const s = String(text || '');
    const a = s.search(/[\[{]/);
    if (a < 0) return null;
    const close = s[a] === '[' ? ']' : '}';
    // Try the longest slice first, then shorter ones, so trailing prose after the JSON is ignored
    for (let stop = s.lastIndexOf(close); stop > a; stop = s.lastIndexOf(close, stop - 1)) {
      try { return JSON.parse(s.slice(a, stop + 1)); } catch (e) { /* keep shrinking */ }
    }
    return null;
  }

  const cleanText = s => String(s == null ? '' : s).replace(/[\u0000-\u001f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 120);
  const cleanList = v => (Array.isArray(v) ? v : String(v == null ? '' : v).split(/[;,|\/]/)).map(cleanText).filter(Boolean).slice(0, 8);
  function parseDateLoose(s, todayIso) {
    s = cleanText(s);
    let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/), y, mo, d;
    if (m) { y = +m[1]; mo = +m[2]; d = +m[3]; }
    else if ((m = s.match(/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{2,4})$/))) { d = +m[1]; mo = +m[2]; y = +m[3]; if (y < 100) y += 2000; }
    else return '';
    const dt = new Date(y, mo - 1, d);
    if (dt.getFullYear() !== y || dt.getMonth() !== mo - 1 || dt.getDate() !== d) return '';
    const iso = isoOf(dt);
    const t = new Date(todayIso + 'T12:00:00');
    return Math.abs(new Date(iso + 'T12:00:00') - t) <= 400 * 864e5 ? iso : '';
  }
  function dowFrom(s) {
    const n = norm(cleanText(s));
    for (const k in DOW_NAMES) if (n.includes(k)) return DOW_NAMES[k];
    return null;
  }

  const ALIASES = {
    venue: ['venue', 'venue_name', 'sala', 'local', 'lugar', 'place', 'lloc', 'club', 'bar'],
    date: ['date', 'fecha', 'data', 'day', 'dia', 'start_date', 'start'],
    weekday: ['weekday', 'dow', 'dia_semana', 'every', 'cada'],
    title: ['title', 'name', 'event', 'evento', 'nom', 'nombre', 'titulo', 'titol'],
    genres: ['genres', 'genre', 'style', 'styles', 'estilo', 'estilos', 'genero', 'generos', 'estil', 'musica', 'music'],
    artists: ['artists', 'artist', 'lineup', 'line_up', 'dj', 'djs', 'artistas', 'artista'],
    url: ['url', 'link', 'web'],
    lat: ['lat', 'latitude', 'latitud'], lon: ['lon', 'lng', 'long', 'longitude', 'longitud']
  };
  /* One loosely-keyed object (CSV row, JSON item, flyer item) -> clean event, or { error } */
  function cleanEvent(o, todayIso, source, kind) {
    const low = {};
    for (const k in o) low[norm(k).trim().replace(/[\s\-]+/g, '_')] = o[k];
    const get = key => { for (const a of ALIASES[key]) if (low[a] != null && low[a] !== '') return low[a]; return ''; };
    let venue = get('venue'), lat = get('lat'), lon = get('lon');
    if (venue && typeof venue === 'object') { lat = venue.lat != null ? venue.lat : lat; lon = venue.lon != null ? venue.lon : lon; venue = venue.name; }
    const e = {
      kind: kind || 'event', source: cleanText(source || low.source || ''),
      title: cleanText(get('title')), venue: { name: cleanText(venue) },
      genres: cleanList(get('genres')), artists: cleanList(get('artists')),
      url: /^https:\/\//.test(String(get('url'))) ? String(get('url')).slice(0, 300) : ''
    };
    if (isFinite(parseFloat(lat)) && isFinite(parseFloat(lon))) { e.venue.lat = parseFloat(lat); e.venue.lon = parseFloat(lon); }
    const date = parseDateLoose(get('date'), todayIso);
    const dow = dowFrom(get('weekday'));
    if (date) e.date = date; else if (dow != null) e.dow = dow; else return { error: 'no usable date or weekday', raw: o };
    if (!e.venue.name && e.venue.lat == null) return { error: 'no venue', raw: o };
    e.id = hash([e.source, nameKey(e.venue.name), e.date || 'd' + e.dow, nameKey(e.title)].join('|'));
    return { event: e };
  }
  function importObjects(items, todayIso, source, kind) {
    const out = { events: [], errors: [] };
    for (const o of (Array.isArray(items) ? items : []).slice(0, 500)) {
      if (!o || typeof o !== 'object') continue;
      const r = cleanEvent(o, todayIso, source, kind);
      if (r.event) out.events.push(r.event); else out.errors.push(r.error);
    }
    return out;
  }
  function parseFlyerReply(text, todayIso) {
    const j = extractJson(text);
    return importObjects(Array.isArray(j) ? j : (j ? [j] : []), todayIso, 'flyer', 'flyer');
  }

  function parseCsv(text) {
    text = String(text || '').replace(/^﻿/, '');
    const first = text.split(/\r?\n/, 1)[0] || '';
    const delim = first.split(';').length > first.split(',').length ? ';' : ',';
    const rows = []; let row = [], cur = '', q = false;
    const endRow = () => { row.push(cur); cur = ''; if (row.some(x => x.trim() !== '')) rows.push(row); row = []; };
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) { if (c === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; }
      else if (c === '"') q = true;
      else if (c === delim) { row.push(cur); cur = ''; }
      else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; endRow(); }
      else cur += c;
    }
    if (cur !== '' || row.length) endRow();
    return rows;
  }
  /* CSV or JSON text -> { events, errors } */
  function importFileText(text, todayIso, source) {
    const t = String(text || '').trim();
    if (/^[\[{]/.test(t)) {
      let j = null; try { j = JSON.parse(t); } catch (e) { return { events: [], errors: ['not valid JSON'] }; }
      return importObjects(Array.isArray(j) ? j : (j.events || [j]), todayIso, source || 'import', 'event');
    }
    const rows = parseCsv(t);
    if (rows.length < 2) return { events: [], errors: ['no data rows'] };
    const head = rows[0];
    return importObjects(rows.slice(1).map(r => Object.fromEntries(head.map((h, i) => [h, r[i]]))), todayIso, source || 'import', 'event');
  }

  /* ============ 7. Heard on site: a few seconds of audio -> numbers -> vibe tags -> evidence ============
     The page records on the phone and keeps only tempo / loudness / bass numbers. No audio leaves the device. */
  const onePole = (x, fc, sr) => {
    const a = 1 - Math.exp(-2 * Math.PI * fc / sr), y = new Float32Array(x.length); let s = 0;
    for (let i = 0; i < x.length; i++) { s += a * (x[i] - s); y[i] = s; }
    return y;
  };
  const sumSq = x => { let s = 0; for (let i = 0; i < x.length; i++) s += x[i] * x[i]; return s; };

  /* Tempo from band-wise onsets. A real pulse also repeats at 2x and 4x its period, so those add support,
     which keeps the beat ahead of the faster subdivisions (hi-hat eighths) that fool a plain autocorrelation. */
  function tempoFromBands(x, sr) {
    const sb = spectralBands(x, sr); if (!sb) return null;
    const m = sb.frames, hopT = sb.hopT, o = new Float64Array(m);
    for (let b = 0; b < 4; b++) {
      const e = sb.B[b], fl = new Float64Array(m); let sq = 0;
      for (let f = 1; f < m; f++) { const d = Math.log1p(1e3 * Math.sqrt(e[f])) - Math.log1p(1e3 * Math.sqrt(e[f - 1])); fl[f] = d > 0 ? d : 0; sq += fl[f] * fl[f]; }
      const r = Math.sqrt(sq / m) || 1; for (let f = 0; f < m; f++) o[f] += fl[f] / r;
    }
    let mean = 0; for (let f = 0; f < m; f++) mean += o[f]; mean /= m;
    let r0 = 0; for (let f = 0; f < m; f++) { o[f] -= mean; r0 += o[f] * o[f]; }
    r0 /= m; if (r0 < 1e-9) return null;
    const lagMin = Math.round(60 / 200 / hopT), lagMax = Math.round(60 / 60 / hopT), ac = new Float64Array(4 * lagMax + 8);
    for (let L = lagMin - 1; L <= 4 * lagMax + 1 && L < m - 8; L++) { let s = 0; for (let i = 0; i + L < m; i++) s += o[i] * o[i + L]; ac[L] = s / (m - L) / r0; }
    const en = new Float64Array(lagMax + 2);
    for (let L = lagMin; L <= lagMax; L++) en[L] = ac[L] + .5 * (ac[2 * L] || 0) + .25 * (ac[4 * L] || 0);
    let best = -1, bestL = 0;
    for (let L = lagMin + 1; L < lagMax; L++) {
      const bpm = 60 / (L * hopT), prior = Math.exp(-.5 * Math.pow(Math.log2(bpm / 110) / .8, 2));
      if (en[L] > en[L - 1] && en[L] >= en[L + 1] && en[L] * prior > best) { best = en[L] * prior; bestL = L; }
    }
    if (!bestL) return null;
    return { bpm: 60 / (bestL * hopT), conf: Math.max(0, Math.min(1, ac[bestL])) };
  }

  /* x: mono Float32Array in -1..1, sr: sample rate. Returns { ok, reason?, bpm, conf, rmsDb, bass, bright } */
  function analyzeAudio(x, sr) {
    const n = x.length;
    if (n < sr * 4) return { ok: false, reason: 'too short' };
    const tot = sumSq(x), rmsDb = 20 * Math.log10(Math.sqrt(tot / n) + 1e-9);
    if (rmsDb < -50) return { ok: false, reason: 'too quiet', rmsDb };
    const lp = onePole(onePole(x, 150, sr), 150, sr);
    const bass = Math.min(1, sumSq(lp) / (tot || 1));
    const lp2 = onePole(x, 2000, sr); let hi = 0;
    for (let i = 0; i < n; i++) { const d = x[i] - lp2[i]; hi += d * d; }
    const bright = Math.min(1, hi / (tot || 1));

    const hop = Math.round(sr * 0.005), m = Math.floor(n / hop);   // 5 ms frames
    const env = sig => { const e = new Float32Array(m); for (let f = 0; f < m; f++) { let s = 0; for (let j = 0; j < hop; j++) { const v = sig[f * hop + j]; s += v * v; } e[f] = Math.sqrt(s / hop); } return e; };
    const flux = e => {
      const o = new Float32Array(m); let sq = 0;
      for (let f = 1; f < m; f++) { const d = Math.log1p(300 * e[f]) - Math.log1p(300 * e[f - 1]); o[f] = d > 0 ? d : 0; sq += o[f] * o[f]; }
      const r = Math.sqrt(sq / m) || 1; for (let f = 0; f < m; f++) o[f] /= r; return o;
    };
    const fa = flux(env(x)), fb = flux(env(lp)), o = new Float32Array(m); let mean = 0;
    for (let f = 0; f < m; f++) { o[f] = fa[f] + fb[f]; mean += o[f]; }
    mean /= m; let r0 = 0;
    for (let f = 0; f < m; f++) { o[f] -= mean; r0 += o[f] * o[f]; }
    r0 /= m;
    if (r0 < 1e-9) return { ok: false, reason: 'no beat', rmsDb };

    const lagMin = Math.round(60 / 200 / (hop / sr)), lagMax = Math.round(60 / 60 / (hop / sr)), ac = new Float32Array(lagMax + 2);
    for (let L = lagMin - 1; L <= lagMax + 1; L++) { let s = 0; for (let i = 0; i + L < m; i++) s += o[i] * o[i + L]; ac[L] = s / (m - L) / r0; }
    const secPerLag = hop / sr; let best = -1, bestL = 0;
    for (let L = lagMin; L <= lagMax; L++) {
      const bpm = 60 / (L * secPerLag), prior = Math.exp(-.5 * Math.pow(Math.log2(bpm / 120) / .9, 2));
      if (ac[L] > ac[L - 1] && ac[L] >= ac[L + 1] && ac[L] * prior > best) { best = ac[L] * prior; bestL = L; }
    }
    if (!bestL) return { ok: false, reason: 'no beat', rmsDb };
    const a = ac[bestL - 1], b = ac[bestL], c = ac[bestL + 1], den = a - 2 * b + c;
    const L = bestL + (den ? .5 * (a - c) / den : 0);
    let conf = Math.max(0, Math.min(1, ac[bestL])), bpmOut = 60 / (L * secPerLag), alt = false;
    if (conf < .15) { // second opinion for dense or compressed music (live bands, loud phone recordings): same idea on frequency bands, beats must repeat over bars
      const t2 = tempoFromBands(x, sr);
      if (t2 && t2.conf >= .22 && t2.conf > conf) { conf = t2.conf; bpmOut = t2.bpm; alt = true; }
    }
    return { ok: conf >= .08, reason: conf >= .08 ? '' : 'no clear beat', weak: conf < .15, alt, bpm: bpmOut, conf, rmsDb, bass, bright };
  }

  /* Rough tempo ranges where each style lives on a dance floor. Tempo alone cannot tell neighbours apart,
     so the result is a broad "vibe", kept deliberately weak (see KIND.listen). */
  const TEMPO = {
    techno: [124, 148], house: [116, 130], electro: [112, 132], disco: [104, 126], 'drum and bass': [164, 180],
    reggaeton: [84, 102], dancehall: [88, 108], trap: [130, 160], 'hip hop': [78, 98], afrobeats: [96, 116],
    bachata: [118, 138], salsa: [92, 112], cumbia: [84, 100], rumba: [100, 125], 'latin pop': [90, 115],
    pop: [98, 128], funk: [96, 118], soul: [66, 100], 'r&b': [62, 98], jazz: [90, 180], reggae: [60, 85],
    rock: [110, 170], 'indie rock': [110, 160], punk: [160, 200], metal: [110, 190], '80s': [100, 132], '90s': [90, 130], synthpop: [110, 130]
  };
  const DANCEY = new Set(['techno', 'house', 'electro', 'disco', 'drum and bass', 'reggaeton', 'dancehall', 'trap', 'afrobeats', 'bachata', 'salsa', 'cumbia', 'latin pop', 'hip hop']);
  function vibeFromAudio(f) {
    if (!f || !isFinite(f.bpm)) return {};
    const bassN = Math.min(1, (f.bass || 0) / .5), out = [];
    for (const g in TEMPO) {
      const [lo, hi] = TEMPO[g];
      let fit = 0;
      for (const [c, w] of [[f.bpm, 1], [f.bpm / 2, .55], [f.bpm * 2, .55]]) {
        const d = c < lo ? lo - c : c > hi ? c - hi : 0;
        fit = Math.max(fit, w * Math.exp(-d * d / (2 * 8 * 8)));
      }
      out.push([g, fit * (DANCEY.has(g) ? .6 + .4 * bassN : .6 + .4 * (1 - bassN))]);
    }
    out.sort((a, b) => b[1] - a[1]);
    const top = out.slice(0, 4).filter(([, s]) => s >= .25);
    if (!top.length) return {};
    const mx = top[0][1], tags = {};
    for (const [g, s] of top) tags[g] = s / mx;
    return tags;
  }

  const nightOfDate = d => isoOf(new Date(d.getTime() - 6 * 36e5));   // 01:00 on Saturday still belongs to Friday night
  const num = (v, lo, hi) => { v = Number(v); return isFinite(v) ? Math.max(lo, Math.min(hi, v)) : null; };
  const listenQuality = (distM, conf) => {
    const prox = distM <= 50 ? 1 : distM >= 150 ? 0 : 1 - .6 * (distM - 50) / 100; // GPS indoors is often off by 30-60 m
    return prox * (.6 + .4 * Math.min(1, conf / .5));
  };
  function nearbyVenues(venues, loc, maxM) {
    return venues.map(v => ({ venue: v, m: haversineKm(loc.lat, loc.lon, v.lat, v.lon) * 1000 }))
      .filter(x => x.m <= maxM).sort((a, b) => a.m - b.m);
  }
  /* Everything that comes back from shared storage is untrusted: clamp every number, check every string. */
  function sanitizeListen(l) {
    if (!l || typeof l !== 'object') return null;
    const o = { v: String(l.v || '').slice(0, 60), night: String(l.night || ''), bpm: num(l.bpm, 50, 220), conf: num(l.conf, 0, 1), bass: num(l.bass, 0, 1), bright: num(l.bright, 0, 1), rmsDb: num(l.rmsDb, -120, 0), dist: num(l.dist, 0, 150), t: num(l.t, 0, 4e12) };
    for (const k of ['bs', 'hs', 'fl', 'ke', 'bc', 'ho', 'sy']) o[k] = l[k] == null ? null : num(l[k], 0, 1);
    o.fam = null; if (l.fam && typeof l.fam === 'object') { const m = {}; for (const k of Object.keys(l.fam).slice(0, 8)) if (FAMILY[k]) { const v = num(l.fam[k], 0, 1); if (v != null) m[k] = v; } if (Object.keys(m).length) o.fam = m; }
    if (!o.v || !/^\d{4}-\d{2}-\d{2}$/.test(o.night)) return null;
    for (const k of ['bpm', 'conf', 'bass', 'bright', 'dist', 't']) if (o[k] == null) return null;
    return o;
  }
  const bassWord = b => b > .45 ? 'heavy bass' : b > .25 ? 'some bass' : 'light bass';
  const DOW_PLURAL = ['Sundays', 'Mondays', 'Tuesdays', 'Wednesdays', 'Thursdays', 'Fridays', 'Saturdays'];

  /* docs: [{ uid, items: [listen, ...] }] from shared storage. Replaces any earlier listen evidence on the venues. */
  function applyListens(venues, docs, now) {
    const byId = new Map(venues.map(v => [v.id, v]));
    for (const v of venues) if (v.ev.some(e => e.fromListen)) v.ev = v.ev.filter(e => !e.fromListen);
    const tonight = nightOfDate(now), seen = new Set(), per = new Map();
    let used = 0;
    for (const d of docs || []) {
      for (const raw of (d.items || []).slice(-60)) {
        const l = sanitizeListen(raw), v = l && byId.get(l.v);
        if (!v) continue;
        const key = hash(['L', d.uid, l.v, l.night].join('|'));
        if (seen.has(key)) continue; seen.add(key);
        const cls = l.fam || (l.ke != null && l.bs != null) ? classifyFeatures({ fam: l.fam, bpm: l.bpm, conf: l.conf, bs: l.bs, hs: l.hs, flat: l.fl, kickEvery: l.ke, bassConc: l.bc, hatOff: l.ho, sync: l.sy }) : null;
        const tags = cls ? tagsFromFamilies(cls) : vibeFromAudio(l);
        if (!Object.keys(tags).length) continue;
        const fam = cls && cls.certainty >= .35 ? '; sounds like ' + FAMILY[cls.top].label.toLowerCase() : cls ? '; style unclear' : '';
        const qc = cls ? .5 + .5 * Math.max(0, Math.min(1, (cls.certainty - .25) / .35)) : .6;
        const q = qc * listenQuality(l.dist, l.conf), age = Math.max(0, Math.round((now - new Date(l.night + 'T12:00:00')) / 864e5));
        v.ev.push({ kind: 'listen', fromListen: true, text: `Heard on site: ${l.conf >= .15 ? '~' + Math.round(l.bpm) + ' BPM, ' : ''}${bassWord(l.bass)}${fam}`, tags, age, q, dates: [l.night], key, src: '', url: '' });
        used++;
        if (l.night < tonight) { const k = v.id; if (!per.has(k)) per.set(k, []); per.get(k).push({ l, uid: d.uid, tags, q }); }
      }
    }
    // Same weekday heard on two or more different nights by two or more different people -> a recurring night.
    for (const [vid, arr] of per) {
      const v = byId.get(vid), byDow = new Map();
      for (const x of arr) {
        if ((now - new Date(x.l.night + 'T12:00:00')) / 864e5 > 56) continue;
        const dow = new Date(x.l.night + 'T12:00:00').getDay();
        if (!byDow.has(dow)) byDow.set(dow, []); byDow.get(dow).push(x);
      }
      for (const [dow, xs] of byDow) {
        const nights = new Set(xs.map(x => x.l.night)), users = new Set(xs.map(x => x.uid));
        if (nights.size < 2 || users.size < 2) continue;
        const tags = {}; let qs = 0;
        for (const x of xs) { qs += x.q; for (const g in x.tags) tags[g] = (tags[g] || 0) + x.tags[g] * x.q; }
        const mx = Math.max(...Object.values(tags)); for (const g in tags) tags[g] /= mx;
        const latest = xs.map(x => x.l.night).sort().pop();
        v.ev.push({ kind: 'recurring', fromListen: true, text: `Heard on ${nights.size} ${DOW_PLURAL[dow]} by ${users.size} people`, tags, age: Math.max(0, Math.round((now - new Date(latest + 'T12:00:00')) / 864e5)), q: .9 * qs / xs.length, dows: [dow], key: hash(['R', vid, dow].join('|')), src: '', url: '' });
      }
    }
    return { used };
  }

  /* ============ 8. Basic on-device classifier: richer features -> style family probabilities ============
     No trained model is shipped. Each family is a hand-written template of what that kind of music usually sounds like
     (tempo band, bass share, kick pattern, off-beat hats...). It is deliberately conservative and can say "unclear". */
  function fftInPlace(re, im) {
    const n = re.length;
    for (let i = 1, j = 0; i < n; i++) { let bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
    for (let len = 2; len <= n; len <<= 1) {
      const ang = -2 * Math.PI / len, wr = Math.cos(ang), wi = Math.sin(ang), half = len >> 1;
      for (let i = 0; i < n; i += len) {
        let cr = 1, ci = 0;
        for (let k = 0; k < half; k++) {
          const a = i + k, b = a + half, tr = re[b] * cr - im[b] * ci, ti = re[b] * ci + im[b] * cr;
          re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti;
          const ncr = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = ncr;
        }
      }
    }
  }
  const BAND_HZ = [40, 200, 600, 2200];
  const setBands = a => { BAND_HZ.splice(0, 4, ...a); };
  /* Band energies per frame (bass 30-150, low-mid 150-500, mid 0.5-2k, high 2-7k Hz), plus flatness and centroid. */
  function spectralBands(x, sr) {
    const dec = Math.max(1, Math.round(sr / 16000)), n = Math.floor(x.length / dec), y = new Float32Array(n);
    for (let i = 0; i < n; i++) { let s = 0; for (let j = 0; j < dec; j++) s += x[i * dec + j]; y[i] = s / dec; }
    const fs = sr / dec, N = 512, H = 128, frames = Math.floor((n - N) / H) + 1;
    if (frames < 20) return null;
    const win = new Float32Array(N); for (let i = 0; i < N; i++) win[i] = .5 - .5 * Math.cos(2 * Math.PI * i / (N - 1));
    const binHz = fs / N, edges = BAND_HZ.concat([Math.min(7000, fs / 2 * .95)]).map(h => Math.max(1, Math.round(h / binHz)));
    const B = [0, 1, 2, 3].map(() => new Float64Array(frames)), re = new Float64Array(N), im = new Float64Array(N);
    let flatSum = 0, flatN = 0, cenSum = 0, cenW = 0;
    for (let f = 0; f < frames; f++) {
      for (let i = 0; i < N; i++) { re[i] = y[f * H + i] * win[i]; im[i] = 0; }
      fftInPlace(re, im);
      const p = new Float64Array(N / 2); for (let k = 0; k < N / 2; k++) p[k] = re[k] * re[k] + im[k] * im[k];
      for (let b = 0; b < 4; b++) { let s = 0; for (let k = edges[b]; k < edges[b + 1]; k++) s += p[k]; B[b][f] = s; }
      let tot = 0, lg = 0, cs = 0, cnt = 0;
      for (let k = edges[2]; k < edges[4]; k++) { tot += p[k]; lg += Math.log(p[k] + 1e-12); cnt++; }
      for (let k = edges[0]; k < edges[4]; k++) cs += k * binHz * p[k];
      const all = B[0][f] + B[1][f] + B[2][f] + B[3][f];
      if (all > 1e-8 && tot > 0) { flatSum += Math.exp(lg / cnt) / (tot / cnt); flatN++; cenSum += cs; cenW += all; }
    }
    return { B, frames, hopT: H / fs, flat: flatN ? flatSum / flatN : 0, centroid: cenW ? cenSum / cenW : 0 };
  }
  const posFlux = e => { const o = new Float64Array(e.length); for (let f = 1; f < e.length; f++) { const d = Math.log1p(1e3 * Math.sqrt(e[f])) - Math.log1p(1e3 * Math.sqrt(e[f - 1])); o[f] = d > 0 ? d : 0; } return o; };
  /* Fold an onset curve over a 2-beat cycle in 16 bins (8 per beat). */
  function foldProfile(o, hopT, bpm) {
    const cyc = 120 / bpm, p = new Float64Array(16), c = new Float64Array(16);
    for (let f = 0; f < o.length; f++) { const ph = ((f * hopT) % cyc) / cyc, b = Math.min(15, Math.floor(ph * 16)); p[b] += o[f]; c[b]++; }
    for (let b = 0; b < 16; b++) p[b] /= c[b] || 1;
    return p;
  }
  const peaky = p => { let s = 0, s2 = 0; for (const v of p) { s += v; s2 += v * v; } const m = s / p.length; return s ? (s2 / p.length - m * m) / (m * m) : 0; };
  const sum3 = (p, i) => p[(i + 15) % 16] + p[i % 16] + p[(i + 1) % 16];

  /* Returns { share:[bass,lowmid,mid,high], flat, centroid, bpm (refined), kickEvery, bassConc, hatOff, sync } or null */
  function rhythmFeatures(x, sr, bpm0) {
    const S = spectralBands(x, sr); if (!S) return null;
    let tot = 0; const sh = S.B.map(b => { let s = 0; for (const v of b) s += v; tot += s; return s; });
    const share = sh.map(s => tot ? s / tot : 0);
    const oB = posFlux(S.B[0]), oH = posFlux(S.B[3]), oM = posFlux(S.B[2].map((v, i) => v + S.B[3][i]));
    let bestBpm = bpm0, bestScore = -1;
    for (let k = -24; k <= 24; k++) { const b = bpm0 * (1 + k * .001), sc = peaky(foldProfile(oB, S.hopT, b)); if (sc > bestScore) { bestScore = sc; bestBpm = b; } }
    const pB = foldProfile(oB, S.hopT, bestBpm), pH = foldProfile(oH, S.hopT, bestBpm), pM = foldProfile(oM, S.hopT, bestBpm);
    let i0 = 0; for (let i = 1; i < 16; i++) if (sum3(pB, i) > sum3(pB, i0)) i0 = i;
    const k1 = sum3(pB, i0), k2 = sum3(pB, i0 + 8), totB = pB.reduce((a, b) => a + b, 0) || 1;
    const on = sum3(pH, i0) + sum3(pH, i0 + 8), off = sum3(pH, i0 + 4) + sum3(pH, i0 + 12);
    let odd = 0, even = 0; for (let j = 0; j < 8; j++) { const v = pM[(i0 + 2 * j) % 16]; if (j % 2) odd += v; else even += v; }
    return { share, flat: S.flat, centroid: S.centroid, bpm: bestBpm, kickEvery: Math.min(k1, k2) / (Math.max(k1, k2) || 1), bassConc: (k1 + k2) / totB, hatOff: off / ((on + off) || 1), sync: odd / ((odd + even) || 1) };
  }

  /* Style families. t: tempo ranges (half/double time allowed at a discount); f: [feature, mean, sigma, weight]. */
  const FAMILY = {
    fourfloor: { label: 'Four-on-the-floor dance (techno, house)', t: [[118, 150]], f: [['bass', .8, .15, 1], ['kickEvery', .8, .3, 1], ['bassConc', .6, .15, .8], ['hatOff', .6, .2, .6], ['conf', .6, .25, .6]],
      tags: { techno: 1, house: 1, electro: .8, disco: .5 } },
    urban: { label: 'Latin urban (reggaeton, dancehall)', t: [[84, 104]], f: [['bass', .8, .15, 1], ['kickEvery', .8, .3, .8], ['bassConc', .55, .15, .6], ['sync', .5, .2, 1], ['conf', .5, .25, .5]],
      tags: { reggaeton: 1, dancehall: .8, afrobeats: .5, 'latin pop': .4 } },
    hiphop: { label: 'Hip hop and trap', t: [[68, 100], [130, 170]], f: [['bass', .8, .15, 1], ['kickEvery', .5, .3, 1], ['bassConc', .45, .15, .8], ['hatOff', .4, .2, .4], ['conf', .4, .25, .5]],
      tags: { 'hip hop': 1, trap: .8, 'r&b': .5 } },
    tropical: { label: 'Tropical and Latin live (salsa, bachata, cumbia)', t: [[92, 140]], f: [['bass', .3, .2, 1], ['kickEvery', .6, .35, .3], ['conf', .4, .2, .6]],
      tags: { salsa: 1, bachata: .9, cumbia: .7, rumba: .6 } },
    band: { label: 'Rock and guitar bands', t: [[100, 185]], f: [['bass', .35, .2, 1], ['flat', .3, .15, .6], ['conf', .45, .25, .5]],
      tags: { rock: 1, 'indie rock': .8, punk: .5, metal: .4, funk: .3 } },
    pop: { label: 'Pop', t: [[95, 130]], f: [['bass', .55, .2, 1], ['kickEvery', .8, .3, .6], ['bassConc', .5, .15, .5], ['conf', .5, .25, .5]],
      tags: { pop: 1, '80s': .4, '90s': .4, synthpop: .5, 'latin pop': .4 } },
    acoustic: { label: 'Acoustic and jazz', t: [[70, 200]], f: [['bass', .08, .1, 1.2], ['conf', .22, .15, .8]],
      tags: { jazz: 1, soul: .6, flamenco: .7, rumba: .3 } }
  };
  const tempoFit = (bpm, ranges) => {
    let best = 0;
    for (const [c, w] of [[bpm, 1], [bpm / 2, .35], [bpm * 2, .35]]) for (const [lo, hi] of ranges) { const d = c < lo ? lo - c : c > hi ? c - hi : 0; best = Math.max(best, w * Math.exp(-d * d / (2 * 9 * 9))); }
    return best;
  };
  /* f: the numbers saved with a listen. Returns { post:{family: prob}, top, margin, certainty } or null */
  function classifyFeatures(f, Tmp) {
    if (f && f.fam) { const m = fromFam(f.fam); if (m) return m; }
    if (!f || !isFinite(f.bpm)) return null;
    const have = f.kickEvery != null && f.bassConc != null;
    const weak = f.conf != null && f.conf < .15; // barely any steady beat (live drums, jazz, a far-off speaker): the tempo is not trusted
    const v = { bass: f.bs != null ? f.bs : f.bass, conf: f.conf, high: f.hs != null ? f.hs : f.bright, flat: f.flat, kickEvery: f.kickEvery, bassConc: f.bassConc, hatOff: f.hatOff, sync: f.sync };
    // A laptop or phone speaker plus a phone mic has almost no bass, so "no bass" says something about the speaker, not the music
    if (v.bass != null && v.bass < .05) { v.bass = null; v.bassConc = null; v.kickEvery = null; }
    const ll = {};
    for (const k in FAMILY) {
      const F = FAMILY[k]; let s = weak ? 0 : 2.5 * Math.log(.05 + tempoFit(f.bpm, F.t));
      for (const [name, mu, sg, w] of F.f) { const x = v[name]; if (x == null || !isFinite(x)) continue; if (!have && ['kickEvery', 'bassConc', 'hatOff', 'sync'].includes(name)) continue; s -= w * Math.pow((x - mu) / sg, 2) / 2; }
      ll[k] = s;
    }
    const T = Tmp || 2.2, mx = Math.max(...Object.values(ll)); let z = 0; const post = {};
    for (const k in ll) { post[k] = Math.exp((ll[k] - mx) / T); z += post[k]; }
    for (const k in post) post[k] /= z;
    const sorted = Object.entries(post).sort((a, b) => b[1] - a[1]);
    return { post, top: sorted[0][0], margin: sorted[0][1] - sorted[1][1], certainty: sorted[0][1], nobass: v.bass == null };
  }
  /* Everything measured from a recording: the tempo analysis plus the richer features. */
  function describeAudio(x, sr) {
    const a = analyzeAudio(x, sr);
    if (!a.ok) return a;
    const r = rhythmFeatures(x, sr, a.bpm);
    if (!r) return a;
    return Object.assign({}, a, { bpm: r.bpm, bs: r.share[0], hs: r.share[3], flat: r.flat, cen: r.centroid, kickEvery: r.kickEvery, bassConc: r.bassConc, hatOff: r.hatOff, sync: r.sync });
  }
  /* The numbers saved with a listen (no audio). Short keys keep shared documents small. */
  function listenFields(f) {
    const r = (v, d) => v == null || !isFinite(v) ? null : Math.round(v * d) / d;
    return { bpm: r(f.bpm, 10), conf: r(f.conf, 100), bass: r(f.bass, 100), bright: r(f.bright, 1000), rmsDb: Math.round(f.rmsDb), bs: r(f.bs, 100), hs: r(f.hs, 1000), fl: r(f.flat, 100), ke: r(f.kickEvery, 100), bc: r(f.bassConc, 100), ho: r(f.hatOff, 100), sy: r(f.sync, 100), fam: f.fam ? famCompact(f.fam) : null };
  }
  const famCompact = fam => { const o = {}; Object.entries(fam).sort((a, b) => b[1] - a[1]).slice(0, 4).forEach(([k, v]) => { if (FAMILY[k] && v > .01) o[k] = Math.round(v * 100) / 100; }); return o; };
  /* A recording used as taste: broad style tags plus a label for the chip. */
  function soundFromAudio(f) {
    const c = classifyFeatures(f);
    if (!c) return null;
    const weak = !f.fam && f.conf != null && f.conf < .15, sure = c.certainty >= (weak ? .5 : .35);
    return { tags: tagsFromFamilies(c), family: sure ? FAMILY[c.top].label : '', guess: FAMILY[c.top].label, certainty: c.certainty, bpm: weak || (f.fam && f.conf < .15) ? null : f.bpm, weak, heard: f.heard || [] };
  }


  /* Small speakers and phone mics colour the sound (a laptop can leave only 300-1200 Hz). Divide by the recording's own
     average spectrum, partly (alpha), so the model hears something closer to a normal recording. Returns 16 kHz-ish audio. */
  function equalizeForModel(x, sr, alpha) {
    alpha = alpha == null ? .8 : alpha;
    const dec = Math.max(1, Math.round(sr / 16000)), n = Math.floor(x.length / dec), N = 1024, H = 512, y = new Float32Array(n);
    for (let i = 0; i < n; i++) { let s = 0; for (let j = 0; j < dec; j++) s += x[i * dec + j]; y[i] = s / dec; }
    const fs = sr / dec, frames = Math.floor((n - N) / H) + 1;
    if (frames < 4) return { x: y, sr: fs };
    const win = new Float32Array(N); for (let i = 0; i < N; i++) win[i] = .5 - .5 * Math.cos(2 * Math.PI * i / N);
    const re = new Float64Array(N), im = new Float64Array(N), K = N / 2 + 1, pw = new Float64Array(K);
    for (let f = 0; f < frames; f++) {
      for (let i = 0; i < N; i++) { re[i] = y[f * H + i] * win[i]; im[i] = 0; }
      fftInPlace(re, im);
      for (let k = 0; k < K; k++) pw[k] += re[k] * re[k] + im[k] * im[k];
    }
    const P = new Float64Array(K), binHz = fs / N;
    for (let k = 0; k < K; k++) { let s = 0, c = 0; for (let j = Math.max(0, k - 4); j <= Math.min(K - 1, k + 4); j++) { s += pw[j]; c++; } P[k] = Math.sqrt(s / c / frames) + 1e-9; }
    const mid = []; for (let k = 0; k < K; k++) if (k * binHz >= 300 && k * binHz <= 1200) mid.push(P[k]);
    mid.sort((a, b) => a - b); const ref = mid.length ? mid[mid.length >> 1] : P[1];
    const g = new Float64Array(K);
    for (let k = 0; k < K; k++) { const hz = k * binHz; let v = Math.pow(ref / P[k], alpha); v = Math.max(.316, Math.min(15.8, v)); if (hz < 80 || hz > 7000) v *= .2; g[k] = v; }
    const out = new Float32Array(n);
    for (let f = 0; f < frames; f++) {
      for (let i = 0; i < N; i++) { re[i] = y[f * H + i] * win[i]; im[i] = 0; }
      fftInPlace(re, im);
      for (let k = 0; k < K; k++) { re[k] *= g[k]; im[k] *= g[k]; if (k > 0 && k < N / 2) { re[N - k] = re[k]; im[N - k] = -im[k]; } }
      for (let i = 0; i < N; i++) im[i] = -im[i];            // inverse FFT through the forward one
      fftInPlace(re, im);
      for (let i = 0; i < N; i++) out[f * H + i] += re[i] / N;
    }
    let pk = 1e-9; for (let i = 0; i < n; i++) pk = Math.max(pk, Math.abs(out[i]));
    for (let i = 0; i < n; i++) out[i] = out[i] / pk * .8;
    return { x: out, sr: fs };
  }
  /* A pretrained sound model (YAMNet, runs on the device) scores 521 kinds of sound. These are the ones that
     say something about nightlife style, and how strongly each points at one of our families. */
  const MODEL_MAP = {
    fourfloor: { 'Techno': 1, 'House music': 1, 'Electronic dance music': .9, 'Trance music': .8, 'Dance music': .6, 'Electronica': .5, 'Dubstep': .6, 'Drum and bass': .6, 'Electronic music': .35, 'Drum machine': .12 },
    urban: { 'Reggae': .7, 'Rhythm and blues': .4, 'Funk': .25, 'Music of Latin America': .25 },
    hiphop: { 'Hip hop music': 1, 'Rapping': .8, 'Dubstep': .3, 'Drum machine': .25 },
    tropical: { 'Salsa music': 1, 'Music of Latin America': .6, 'Music of Africa': .4 },
    band: { 'Rock music': 1, 'Heavy metal': .9, 'Punk rock': .9, 'Grunge': .9, 'Progressive rock': .8, 'Rock and roll': .8, 'Psychedelic rock': .8, 'Independent music': .5, 'Electric guitar': .55, 'Bass guitar': .25, 'Drum kit': .12, 'Ska': .4 },
    pop: { 'Pop music': 1, 'Disco': .6, 'Music of Bollywood': .3 },
    acoustic: { 'Jazz': 1, 'Flamenco': .9, 'Blues': .8, 'Folk music': .8, 'Swing music': .8, 'Classical music': .7, 'Soul music': .6, 'Country': .6, 'Saxophone': .5, 'Acoustic guitar': .4, 'Orchestra': .35, 'Gospel music': .4, 'Piano': .3, 'Opera': .3 }
  };
  const GENERIC_SOUNDS = new Set(['Music', 'Musical instrument', 'Silence', 'Speech', 'Inside, small room', 'Inside, large room or hall', 'Outside, urban or manmade', 'Static', 'Noise', 'Sound effect']);
  /* scores: { 'Rock music': 0.6, ... } (best score of each class over the recording). Returns null if it does not sound like music. */
  function familiesFromScores(scores) {
    if (!scores || (scores['Music'] || 0) < .25) return null;
    const e = {}; let strength = 0;
    for (const k in MODEL_MAP) { let m = 0; for (const c in MODEL_MAP[k]) m = Math.max(m, (scores[c] || 0) * MODEL_MAP[k][c]); e[k] = m; strength = Math.max(strength, m); }
    // Genre scores from the model are small even when it is right, so what counts is the ranking: sharpen it,
    // but fall back towards "no idea" when every score is tiny.
    const sharp = {}; let z = 0; for (const k in e) { sharp[k] = Math.pow(e[k] + .02, 1.6); z += sharp[k]; }
    const w = Math.min(1, strength / .12), post = {}, n = Object.keys(e).length;
    for (const k in e) post[k] = w * sharp[k] / z + (1 - w) / n;
    const ranked = Object.entries(scores).filter(([c, v]) => !GENERIC_SOUNDS.has(c) && v >= .05).sort((a, b) => b[1] - a[1]);
    const heard = ranked.filter(([, v]) => v >= .12).slice(0, 2).map(([c]) => c.toLowerCase());
    const top = ranked.slice(0, 4).map(([c, v]) => c.toLowerCase() + ' ' + v.toFixed(2)).join(', ');
    return { post, strength, heard, top };
  }
  /* Model and beat-based guesses together: the model leads when it is clear, the beat guess helps when it is not. */
  function blendFamilies(model, heur) {
    if (!model) return null;
    const w = heur ? Math.max(0, Math.min(heur.nobass ? .15 : .6, .6 - model.strength * 2)) : 0, post = {};
    for (const k in FAMILY) post[k] = (1 - w) * model.post[k] + w * (heur && heur.post[k] || 0);
    return post;
  }
  /* A stored or blended family posterior becomes a classification result. */
  function fromFam(fam) {
    const post = {}; let z = 0;
    for (const k in FAMILY) { post[k] = Math.max(0, Number(fam && fam[k]) || 0); z += post[k]; }
    if (z <= 0) return null;
    for (const k in post) post[k] /= z;
    const sorted = Object.entries(post).sort((a, b) => b[1] - a[1]);
    return { post, top: sorted[0][0], margin: sorted[0][1] - sorted[1][1], certainty: sorted[0][1], model: true };
  }
  function tagsFromFamilies(c) {
    if (!c) return {};
    const t = {};
    for (const k in c.post) for (const g in FAMILY[k].tags) t[g] = (t[g] || 0) + c.post[k] * FAMILY[k].tags[g];
    const top = Object.entries(t).sort((a, b) => b[1] - a[1]).slice(0, 4), mx = top[0] ? top[0][1] : 0, out = {};
    for (const [g, s] of top) if (s >= .25 * mx && s > .08) out[g] = s / mx;
    return out;
  }

  const api = { SONGS, VENUES, KIND, RELATED, CONF_STEPS, MIN_MATCH, NAME_HINTS, GENRE_HINTS, fromOsm, fromOsmAll, searchSongs, tasteVector, scoreVenue, search, dayList, dayInfo, confLabel, haversineKm,
    analyzeAudio, describeAudio, equalizeForModel, familiesFromScores, blendFamilies, fromFam, MODEL_MAP, vibeFromAudio, rhythmFeatures, soundFromAudio, listenFields, setBands, classifyFeatures, tagsFromFamilies, FAMILY, spectralBands, listenQuality, nearbyVenues, sanitizeListen, applyListens, nightOfDate, hintTags, nameKey, makeMatcher, eventEvidence, addEvidence, applyEvents, flyerPrompt, parseFlyerReply, extractJson, parseCsv, importFileText, importObjects, parseDateLoose, hash };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.TS = api;
})(typeof self !== 'undefined' ? self : this);
