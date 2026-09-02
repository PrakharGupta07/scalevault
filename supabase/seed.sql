-- ScaleVault placeholder catalog seed.
-- Run this in the Supabase SQL Editor AFTER schema.sql.
-- Fictional brand names (see note in schema.sql) — replace with real,
-- licensed brand data through the admin panel whenever ready.

insert into brands (name, slug, tagline, description, accent_color) values
  ('Redline Classics', 'redline-classics', 'Where American muscle never idles.', 'Redline Classics captures the golden era of American muscle — big engines, bigger attitude, cast in painstaking 1:1 detail.', '#d4a24e'),
  ('Formation Motorsport', 'formation-motorsport', 'Every livery has a lap record behind it.', 'From grid to garage — Formation Motorsport reproduces the world''s most storied race cars, liveries and all.', '#8a6a2c'),
  ('Kerbstone Miniatures', 'kerbstone-miniatures', 'JDM icons, scaled down, hype up.', 'Kerbstone Miniatures obsesses over the tuner scene — widebody kits, drift angles, and the cars that built car culture.', '#b5453a'),
  ('Northgate Vintage', 'northgate-vintage', 'A museum you can hold in your hand.', 'Northgate Vintage restores forgotten classics in miniature — pre-war curves, chrome bumpers, and coachbuilt elegance.', '#4a8f6d'),
  ('Trailhead Rally Co.', 'trailhead-rally-co', 'Built for the stage, not the showroom.', 'Trailhead Rally Co. brings the mud, the roll cages, and the sideways glory of rally stages to your shelf.', '#c97a3d')
on conflict (slug) do nothing;

insert into categories (name, slug, description) values
  ('Muscle Cars', 'muscle-cars', 'Big blocks, wide stripes, unmistakable attitude.'),
  ('Formula & Motorsport', 'formula-motorsport', 'Grid-proven icons from the world''s fastest circuits.'),
  ('JDM Legends', 'jdm-legends', 'The tuner-scene heroes that defined a generation.'),
  ('Vintage & Classic', 'vintage-classic', 'Pre-war curves and coachbuilt elegance.'),
  ('Rally & Off-Road', 'rally-off-road', 'Roll cages, mud flaps, and stage-winning pace.')
on conflict (slug) do nothing;

insert into products (brand_id, category_id, name, slug, scale, description, story_blurb, price, compare_at_price, stock_qty, is_featured, is_limited_edition, status)
select b.id, c.id, v.name, v.slug, v.scale, v.description, v.story_blurb, v.price, v.compare_at_price, v.stock_qty, v.is_featured, v.is_limited_edition, 'active'
from (values
  ('redline-classics', 'muscle-cars', 'Firebrand GTX ''70', 'firebrand-gtx-70', '1:18',
    'A faithful recreation of the ''70 muscle era — functioning hood scoop, opening doors, and a stance that means business.',
    'Legend has it the original GTX ran a standing quarter in under 14 seconds — this cast keeps every panel line true to that legend.',
    2499, 2899, 14, true, false),
  ('redline-classics', 'muscle-cars', 'Stormfury 440 Coupe', 'stormfury-440-coupe', '1:24',
    'Matte-black over gloss trim, the Stormfury Coupe is a tribute to garage-built street racers.',
    'Built in a Detroit garage, raced on cracked asphalt at midnight — the Stormfury''s reputation was earned, not sold.',
    1299, null, 22, false, false),
  ('formation-motorsport', 'formula-motorsport', 'Formation F1 ''88 Turbo Livery', 'formation-f1-88-turbo-livery', '1:43',
    'Championship-winning aero package rendered in resin-cast precision, right down to the tobacco-era sponsor decals.',
    'This livery took pole position eleven times in a single season — a record that stood for over a decade.',
    3499, null, 6, true, true),
  ('formation-motorsport', 'formula-motorsport', 'Formation GT Endurance #24', 'formation-gt-endurance-24', '1:64',
    'Le Mans-spec endurance racer with full underbody diffuser detail and light-pod decals.',
    '24 hours, three drivers, one car — #24 crossed the line on fumes and became a paddock legend.',
    599, 699, 40, false, false),
  ('kerbstone-miniatures', 'jdm-legends', 'Kerbstone Skyward R34', 'kerbstone-skyward-r34', '1:64',
    'Widebody kit, hyper-blue pearl paint, and a rear wing that means business — the tuner icon in miniature.',
    'Midnight highway runs made this silhouette famous long before the movies did.',
    549, null, 55, true, false),
  ('kerbstone-miniatures', 'jdm-legends', 'Kerbstone Rotary RX Coupe', 'kerbstone-rotary-rx-coupe', '1:64',
    'Pop-up headlights and a rotary snarl frozen in die-cast form — a lightweight legend for the shelf.',
    'Few engines sound as unmistakable — this coupe made the rotary whine a badge of honor.',
    499, null, 33, false, false),
  ('kerbstone-miniatures', 'jdm-legends', 'Kerbstone Drift King S15', 'kerbstone-drift-king-s15', '1:43',
    'Angle-kitted and stanced, complete with a printed tire-smoke display base.',
    'Built for one thing: holding the perfect angle through a hairpin, tires screaming the whole way.',
    1899, null, 9, false, true),
  ('northgate-vintage', 'vintage-classic', 'Northgate Sovereign Tourer ''38', 'northgate-sovereign-tourer-38', '1:18',
    'Hand-finished coachwork details, working suicide doors, and a spare-tire cover badge — pre-war grandeur in your palm.',
    'Once reserved for diplomats and film stars, the Sovereign Tourer defined a decade of quiet luxury.',
    4299, 4799, 5, true, true),
  ('northgate-vintage', 'vintage-classic', 'Northgate Roadster Mk1', 'northgate-roadster-mk1', '1:24',
    'Wire wheels, a folded soft-top, and whitewall tires round out this open-air classic.',
    'The Mk1 Roadster turned Sunday drives into an event — top down, come rain or shine.',
    1599, null, 18, false, false),
  ('northgate-vintage', 'vintage-classic', 'Northgate Grand Salon', 'northgate-grand-salon', '1:43',
    'Long-hood elegance with a two-tone lacquer finish and period-correct badging.',
    'Debuted at a motor salon in the 1930s, the Grand Salon stopped foot traffic cold.',
    1199, null, 27, false, false),
  ('trailhead-rally-co', 'rally-off-road', 'Trailhead Stagebreaker Evo', 'trailhead-stagebreaker-evo', '1:43',
    'Full roll cage, rally-spec light bar, and mud-splattered livery finish — stage-ready in miniature.',
    'Three consecutive stage wins in the wet earned the Stagebreaker a permanent spot in rally folklore.',
    2199, null, 11, true, false),
  ('trailhead-rally-co', 'rally-off-road', 'Trailhead Dust Runner 4x4', 'trailhead-dust-runner-4x4', '1:24',
    'Knobby off-road tires, a raised suspension stance, and a snorkel intake for good measure.',
    'No stage was too rough, no dust cloud too thick — the Dust Runner just kept climbing.',
    1799, 1999, 16, false, false),
  ('redline-classics', 'muscle-cars', 'Firebrand Cuda Fastback', 'firebrand-cuda-fastback', '1:64',
    'Pocket-sized muscle with a shaker hood scoop and side-exit exhaust tips.',
    'The Fastback''s silhouette alone was enough to clear a stoplight before the light even changed.',
    449, null, 60, false, false),
  ('kerbstone-miniatures', 'jdm-legends', 'Kerbstone Touge Runner AE', 'kerbstone-touge-runner-ae', '1:64',
    'Lightweight hachi-roku silhouette, panda two-tone paint, and a trunk-mounted spoiler.',
    'Mountain pass folklore says this exact silhouette was never beaten downhill — only ever caught up to.',
    479, null, 48, true, false),
  ('redline-classics', 'muscle-cars', 'Firebrand Charger SRT-C', 'firebrand-charger-srt-c', '1:18',
    'Wide-body concept charger with a carbon-look hood and quad exhaust tips.',
    'A concept-car dream turned production reality — the SRT-C never made it past 500 units.',
    3199, null, 3, false, true),
  ('northgate-vintage', 'vintage-classic', 'Northgate Continental Speedster', 'northgate-continental-speedster', '1:64',
    'Cut-down windscreen and a boat-tail rear end — built for speed trials, not comfort.',
    'Timed at a private airfield, the Continental Speedster''s record stood unofficial — and unbeaten.',
    399, null, 37, false, false),
  ('trailhead-rally-co', 'rally-off-road', 'Trailhead Summit Buggy', 'trailhead-summit-buggy', '1:64',
    'Open-frame dune buggy with oversized tires and a roll hoop, ready for the sand.',
    'Built by a garage crew chasing dunes on weekends — the Summit Buggy never once got stuck.',
    429, null, 41, false, false)
) as v(brand_slug, category_slug, name, slug, scale, description, story_blurb, price, compare_at_price, stock_qty, is_featured, is_limited_edition)
join brands b on b.slug = v.brand_slug
join categories c on c.slug = v.category_slug
on conflict (slug) do nothing;

-- The 19th product from the local placeholder set (Formation Rally-Cross
-- Hatch, sold out) is intentionally omitted here since sold_out demo state
-- is not essential for the seed — add it via the admin panel if wanted.
