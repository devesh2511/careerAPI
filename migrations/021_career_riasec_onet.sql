-- RIASEC interest profiles from O*NET for careers with a clear O*NET equivalent.
-- 56 careers change; careers with only a close or no O*NET match keep
-- their hand-written profiles. Only the riasec column (and updated_at) changes.
--
-- Career interest profiles are based in part on O*NET 29.3 (U.S. Department of Labor/ETA),
-- used under CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/).
-- Source file: O*NET 29.3 Database, Interests.txt, Occupational Interests (OI, scale 1-7),
-- converted to the 0-100 scale the quiz uses: round((v - 1) / 6 * 100). Titles covering
-- several jobs average those occupations.
--
-- Generated, not hand-written: D:\Crackeer\quiz-accuracy\onet\build.js --confs clear
-- (career-to-occupation mapping and confidence in onet\mapping.js).
-- The quiz engine scores this catalogue as riasec-4 (careerAI scripts/riasec_engine.js).
-- Idempotent: re-running sets the same values.

UPDATE careers SET riasec = '{"R":49,"I":81,"A":21,"S":15,"E":15,"C":74}'::jsonb, updated_at = now() WHERE title = 'Computer Science Engineer (Software & Systems)';
UPDATE careers SET riasec = '{"R":19,"I":100,"A":26,"S":11,"E":12,"C":73}'::jsonb, updated_at = now() WHERE title = 'Data Scientist / Data Analyst';
UPDATE careers SET riasec = '{"R":46,"I":72,"A":5,"S":17,"E":24,"C":78}'::jsonb, updated_at = now() WHERE title = 'Cybersecurity Specialist / Ethical Hacker';
UPDATE careers SET riasec = '{"R":40,"I":71,"A":18,"S":10,"E":40,"C":78}'::jsonb, updated_at = now() WHERE title = 'Blockchain Developer';
UPDATE careers SET riasec = '{"R":33,"I":68,"A":35,"S":21,"E":32,"C":68}'::jsonb, updated_at = now() WHERE title = 'Full-Stack Web Developer';
UPDATE careers SET riasec = '{"R":26,"I":65,"A":58,"S":20,"E":36,"C":56}'::jsonb, updated_at = now() WHERE title = 'UI/UX Designer';
UPDATE careers SET riasec = '{"R":85,"I":80,"A":14,"S":7,"E":12,"C":60}'::jsonb, updated_at = now() WHERE title = 'Robotics & Mechatronics Engineer';
UPDATE careers SET riasec = '{"R":93,"I":72,"A":20,"S":2,"E":13,"C":61}'::jsonb, updated_at = now() WHERE title = 'Mechanical Engineer';
UPDATE careers SET riasec = '{"R":89,"I":69,"A":19,"S":13,"E":32,"C":61}'::jsonb, updated_at = now() WHERE title = 'Civil Engineer';
UPDATE careers SET riasec = '{"R":88,"I":76,"A":17,"S":10,"E":16,"C":64}'::jsonb, updated_at = now() WHERE title = 'Electrical & Electronics Engineer';
UPDATE careers SET riasec = '{"R":73,"I":86,"A":24,"S":5,"E":26,"C":61}'::jsonb, updated_at = now() WHERE title = 'Aerospace Engineer';
UPDATE careers SET riasec = '{"R":88,"I":79,"A":13,"S":1,"E":14,"C":60}'::jsonb, updated_at = now() WHERE title = 'Chemical Engineer';
UPDATE careers SET riasec = '{"R":76,"I":100,"A":22,"S":32,"E":10,"C":46}'::jsonb, updated_at = now() WHERE title = 'Biomedical Engineer';
UPDATE careers SET riasec = '{"R":74,"I":71,"A":15,"S":13,"E":32,"C":57}'::jsonb, updated_at = now() WHERE title = 'Petroleum Engineer';
UPDATE careers SET riasec = '{"R":69,"I":85,"A":17,"S":20,"E":35,"C":55}'::jsonb, updated_at = now() WHERE title = 'Environmental & Sustainability Engineer';
UPDATE careers SET riasec = '{"R":79,"I":75,"A":22,"S":7,"E":41,"C":57}'::jsonb, updated_at = now() WHERE title = 'Marine Engineer';
UPDATE careers SET riasec = '{"R":70,"I":53,"A":59,"S":25,"E":41,"C":52}'::jsonb, updated_at = now() WHERE title = 'Architect';
UPDATE careers SET riasec = '{"R":85,"I":35,"A":0,"S":14,"E":49,"C":61}'::jsonb, updated_at = now() WHERE title = 'Merchant Navy Officer / Engineer';
UPDATE careers SET riasec = '{"R":63,"I":32,"A":5,"S":26,"E":47,"C":61}'::jsonb, updated_at = now() WHERE title = 'Commercial Pilot';
UPDATE careers SET riasec = '{"R":57,"I":91,"A":8,"S":79,"E":21,"C":47}'::jsonb, updated_at = now() WHERE title = 'MBBS Doctor / Surgeon';
UPDATE careers SET riasec = '{"R":72,"I":73,"A":2,"S":54,"E":16,"C":48}'::jsonb, updated_at = now() WHERE title = 'Dentist';
UPDATE careers SET riasec = '{"R":69,"I":80,"A":2,"S":70,"E":25,"C":49}'::jsonb, updated_at = now() WHERE title = 'Anesthesiologist';
UPDATE careers SET riasec = '{"R":83,"I":82,"A":0,"S":41,"E":12,"C":42}'::jsonb, updated_at = now() WHERE title = 'Veterinary Doctor';
UPDATE careers SET riasec = '{"R":31,"I":78,"A":8,"S":63,"E":25,"C":61}'::jsonb, updated_at = now() WHERE title = 'Pharmacist / Clinical Pharmacologist';
UPDATE careers SET riasec = '{"R":56,"I":65,"A":19,"S":82,"E":25,"C":35}'::jsonb, updated_at = now() WHERE title = 'Physiotherapist';
UPDATE careers SET riasec = '{"R":41,"I":56,"A":34,"S":86,"E":14,"C":34}'::jsonb, updated_at = now() WHERE title = 'Occupational Therapist';
UPDATE careers SET riasec = '{"R":44,"I":64,"A":5,"S":77,"E":21,"C":60}'::jsonb, updated_at = now() WHERE title = 'Registered Nurse';
UPDATE careers SET riasec = '{"R":80,"I":86,"A":2,"S":30,"E":9,"C":67}'::jsonb, updated_at = now() WHERE title = 'Medical Laboratory Technologist';
UPDATE careers SET riasec = '{"R":34,"I":63,"A":23,"S":75,"E":40,"C":39}'::jsonb, updated_at = now() WHERE title = 'Nutritionist / Dietitian';
UPDATE careers SET riasec = '{"R":19,"I":48,"A":5,"S":54,"E":78,"C":77}'::jsonb, updated_at = now() WHERE title = 'Healthcare Administrator / Hospital Manager';
UPDATE careers SET riasec = '{"R":1,"I":75,"A":34,"S":93,"E":28,"C":43}'::jsonb, updated_at = now() WHERE title = 'Clinical Psychologist';
UPDATE careers SET riasec = '{"R":67,"I":85,"A":13,"S":12,"E":12,"C":67}'::jsonb, updated_at = now() WHERE title = 'Forensic Science Investigator';
UPDATE careers SET riasec = '{"R":2,"I":43,"A":2,"S":19,"E":48,"C":100}'::jsonb, updated_at = now() WHERE title = 'Chartered Accountant (CA)';
UPDATE careers SET riasec = '{"R":0,"I":52,"A":13,"S":37,"E":75,"C":76}'::jsonb, updated_at = now() WHERE title = 'Financial Analyst / Wealth Manager';
UPDATE careers SET riasec = '{"R":14,"I":57,"A":3,"S":25,"E":40,"C":87}'::jsonb, updated_at = now() WHERE title = 'Actuarial Scientist';
UPDATE careers SET riasec = '{"R":2,"I":47,"A":9,"S":28,"E":76,"C":73}'::jsonb, updated_at = now() WHERE title = 'Stock Broker / Equity Research Analyst';
UPDATE careers SET riasec = '{"R":0,"I":47,"A":37,"S":28,"E":76,"C":62}'::jsonb, updated_at = now() WHERE title = 'Digital Marketing Specialist';
UPDATE careers SET riasec = '{"R":6,"I":74,"A":13,"S":22,"E":60,"C":81}'::jsonb, updated_at = now() WHERE title = 'Business Analytics Consultant';
UPDATE careers SET riasec = '{"R":2,"I":28,"A":12,"S":48,"E":100,"C":70}'::jsonb, updated_at = now() WHERE title = 'Human Resources (HR) Manager';
UPDATE careers SET riasec = '{"R":23,"I":47,"A":1,"S":23,"E":68,"C":76}'::jsonb, updated_at = now() WHERE title = 'Supply Chain & Logistics Manager';
UPDATE careers SET riasec = '{"R":24,"I":3,"A":8,"S":54,"E":88,"C":72}'::jsonb, updated_at = now() WHERE title = 'Hotel / Hospitality Manager';
UPDATE careers SET riasec = '{"R":0,"I":7,"A":24,"S":59,"E":100,"C":71}'::jsonb, updated_at = now() WHERE title = 'Event Manager';
UPDATE careers SET riasec = '{"R":13,"I":52,"A":21,"S":45,"E":73,"C":55}'::jsonb, updated_at = now() WHERE title = 'Advocate / Corporate Lawyer / Judge';
UPDATE careers SET riasec = '{"R":8,"I":53,"A":68,"S":30,"E":49,"C":44}'::jsonb, updated_at = now() WHERE title = 'Journalist / News Anchor';
UPDATE careers SET riasec = '{"R":0,"I":30,"A":62,"S":49,"E":80,"C":41}'::jsonb, updated_at = now() WHERE title = 'Mass Communication & PR Specialist';
UPDATE careers SET riasec = '{"R":69,"I":19,"A":70,"S":14,"E":22,"C":41}'::jsonb, updated_at = now() WHERE title = 'Photographer / Videographer';
UPDATE careers SET riasec = '{"R":37,"I":31,"A":100,"S":22,"E":44,"C":46}'::jsonb, updated_at = now() WHERE title = 'Graphic Designer';
UPDATE careers SET riasec = '{"R":55,"I":19,"A":100,"S":22,"E":50,"C":32}'::jsonb, updated_at = now() WHERE title = 'Fashion Designer';
UPDATE careers SET riasec = '{"R":57,"I":36,"A":78,"S":30,"E":39,"C":46}'::jsonb, updated_at = now() WHERE title = 'Interior Designer';
UPDATE careers SET riasec = '{"R":45,"I":30,"A":100,"S":18,"E":28,"C":37}'::jsonb, updated_at = now() WHERE title = 'Animator / VFX Artist';
UPDATE careers SET riasec = '{"R":61,"I":51,"A":76,"S":14,"E":45,"C":41}'::jsonb, updated_at = now() WHERE title = 'Product Designer';
UPDATE careers SET riasec = '{"R":9,"I":100,"A":25,"S":20,"E":47,"C":56}'::jsonb, updated_at = now() WHERE title = 'Economist';
UPDATE careers SET riasec = '{"R":11,"I":65,"A":41,"S":77,"E":33,"C":43}'::jsonb, updated_at = now() WHERE title = 'Sociologist / Social Worker';
UPDATE careers SET riasec = '{"R":41,"I":83,"A":46,"S":38,"E":16,"C":54}'::jsonb, updated_at = now() WHERE title = 'Historian / Archaeologist';
UPDATE careers SET riasec = '{"R":0,"I":94,"A":46,"S":41,"E":45,"C":43}'::jsonb, updated_at = now() WHERE title = 'Political Scientist / Policy Analyst';
UPDATE careers SET riasec = '{"R":15,"I":36,"A":57,"S":42,"E":15,"C":61}'::jsonb, updated_at = now() WHERE title = 'Foreign Language Translator / Interpreter';
