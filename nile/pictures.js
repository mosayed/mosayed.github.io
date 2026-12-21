// Picture set for "How do you say…?" questions and the Listen & Tap game.
// Each picture: key, English label, Arabic label, inline SVG (viewBox 0 0 64 64).
window.PICTURES = [
  { key: 'water', en: 'Water', ar: 'ماء', svg: '<path d="M32 8C24 22 16 30 16 40a16 16 0 0 0 32 0C48 30 40 22 32 8z" fill="#8DB3DD" stroke="#1D4E89" stroke-width="3" stroke-linejoin="round"/><path d="M24 42a8 8 0 0 0 8 8" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>' },
  { key: 'bread', en: 'Bread', ar: 'خبز', svg: '<ellipse cx="32" cy="36" rx="24" ry="16" fill="#E9B97A" stroke="#A8561A" stroke-width="3"/><path d="M20 30l6 8M30 27l6 8M40 28l5 7" stroke="#A8561A" stroke-width="3" stroke-linecap="round"/>' },
  { key: 'tea', en: 'Tea', ar: 'شاي', svg: '<path d="M14 28h30v10a15 15 0 0 1-30 0z" fill="#fff" stroke="#A8561A" stroke-width="3"/><path d="M44 32h4a6 6 0 0 1 0 12h-6" fill="none" stroke="#A8561A" stroke-width="3"/><path d="M17 31h24" stroke="#B7652A" stroke-width="4"/><path d="M22 8c-3 4 3 7 0 11M30 8c-3 4 3 7 0 11M38 8c-3 4 3 7 0 11" stroke="#C9B79F" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M10 56h40" stroke="#A8561A" stroke-width="3" stroke-linecap="round"/>' },
  { key: 'milk', en: 'Milk', ar: 'حليب', svg: '<path d="M20 12h24l-3 44H23z" fill="#fff" stroke="#1D4E89" stroke-width="3" stroke-linejoin="round"/><path d="M21.5 26h21l-2 28H23.5z" fill="#EEF3FA"/><path d="M21 26c4-3 8 3 11 0s8-3 11 0" stroke="#1D4E89" stroke-width="2" fill="none"/>' },
  { key: 'dates', en: 'Dates', ar: 'تمر', svg: '<path d="M32 6v14M32 20c-6 2-12 8-14 16M32 20c6 2 12 8 14 16M32 20v18" stroke="#7A5A3A" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse cx="18" cy="44" rx="6" ry="9" fill="#8B3A1E" stroke="#5E2410" stroke-width="2"/><ellipse cx="32" cy="48" rx="6" ry="9" fill="#A0461F" stroke="#5E2410" stroke-width="2"/><ellipse cx="46" cy="44" rx="6" ry="9" fill="#8B3A1E" stroke="#5E2410" stroke-width="2"/>' },
  { key: 'fish', en: 'Fish', ar: 'سمك', svg: '<path d="M6 32c8-14 28-14 36 0-8 14-28 14-36 0z" fill="#8DB3DD" stroke="#1D4E89" stroke-width="3"/><path d="M42 32l14-10v20z" fill="#8DB3DD" stroke="#1D4E89" stroke-width="3" stroke-linejoin="round"/><circle cx="17" cy="29" r="3" fill="#1D4E89"/><path d="M26 24c3 5 3 11 0 16" stroke="#1D4E89" stroke-width="2" fill="none"/>' },
  { key: 'sun', en: 'Sun', ar: 'شمس', svg: '<circle cx="32" cy="32" r="12" fill="#F2C063" stroke="#A8561A" stroke-width="3"/><path d="M32 6v8M32 50v8M6 32h8M50 32h8M13.6 13.6l5.7 5.7M44.7 44.7l5.7 5.7M13.6 50.4l5.7-5.7M44.7 19.3l5.7-5.7" stroke="#A8561A" stroke-width="3" stroke-linecap="round"/>' },
  { key: 'moon', en: 'Moon', ar: 'قمر', svg: '<path d="M40 8a24 24 0 1 0 16 36A20 20 0 0 1 40 8z" fill="#F7E3A1" stroke="#A8561A" stroke-width="3" stroke-linejoin="round"/>' },
  { key: 'star', en: 'Star', ar: 'نجمة', svg: '<path d="M32 6l7.6 16.4 18 2-13.4 12.2 3.8 17.8L32 45.4 16 54.4l3.8-17.8L6.4 24.4l18-2z" fill="#F2C063" stroke="#A8561A" stroke-width="3" stroke-linejoin="round"/>' },
  { key: 'house', en: 'House', ar: 'بيت', svg: '<rect x="8" y="22" width="48" height="34" fill="#F4D9B8" stroke="#A8561A" stroke-width="3"/><path d="M8 22l6-7 6 7 6-7 6 7 6-7 6 7 6-7 6 7" fill="none" stroke="#1D4E89" stroke-width="3" stroke-linejoin="round"/><path d="M25 56V42a7 7 0 0 1 14 0v14z" fill="#1D4E89"/><rect x="13" y="30" width="8" height="8" fill="#8DB3DD"/><rect x="43" y="30" width="8" height="8" fill="#8DB3DD"/>' },
  { key: 'palm', en: 'Palm tree', ar: 'نخلة', svg: '<path d="M32 58c1-14 1-24 0-34" stroke="#7A5A3A" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M32 24C24 14 12 14 6 18M32 24c8-10 20-10 26-6M32 24c-4-10-10-16-18-18M32 24c4-10 10-16 18-18" stroke="#2F7D4F" stroke-width="4" fill="none" stroke-linecap="round"/>' },
  { key: 'boat', en: 'Boat', ar: 'مركب', svg: '<path d="M6 42h52l-8 12H14z" fill="#A8561A" stroke="#7A3A10" stroke-width="2" stroke-linejoin="round"/><path d="M32 42V8" stroke="#7A5A3A" stroke-width="3"/><path d="M34 10l18 28H34z" fill="#fff" stroke="#C9B79F" stroke-width="2.5" stroke-linejoin="round"/><path d="M4 60c6-3 10 3 16 0s10-3 16 0 10 3 16 0 8-2 10 0" stroke="#8DB3DD" stroke-width="3" fill="none" stroke-linecap="round"/>' },
  { key: 'cat', en: 'Cat', ar: 'قطة', svg: '<path d="M14 26L12 8l14 10h12l14-10-2 18c4 5 5 10 5 14 0 11-10 18-23 18S9 51 9 40c0-4 1-9 5-14z" fill="#E9B97A" stroke="#7A5A3A" stroke-width="3" stroke-linejoin="round"/><circle cx="24" cy="36" r="3" fill="#2A211B"/><circle cx="40" cy="36" r="3" fill="#2A211B"/><path d="M29 44l3 3 3-3M32 47v2M18 46l-10 2M18 42H7M46 46l10 2M46 42h11" stroke="#2A211B" stroke-width="2" stroke-linecap="round" fill="none"/>' },
  { key: 'goat', en: 'Goat', ar: 'ماعز', svg: '<path d="M22 18c-4-6-10-8-14-6 4 2 6 6 8 10M42 18c4-6 10-8 14-6-4 2-6 6-8 10" stroke="#7A5A3A" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M18 22h28c2 8 0 18-6 24l-4 10h-8l-4-10c-6-6-8-16-6-24z" fill="#F1E6D6" stroke="#7A5A3A" stroke-width="3" stroke-linejoin="round"/><path d="M14 24l-8 4 10 4M50 24l8 4-10 4" fill="#F1E6D6" stroke="#7A5A3A" stroke-width="2.5" stroke-linejoin="round"/><circle cx="26" cy="32" r="2.5" fill="#2A211B"/><circle cx="38" cy="32" r="2.5" fill="#2A211B"/><path d="M30 56c0 4 4 4 4 0" stroke="#7A5A3A" stroke-width="2.5" fill="none"/>' },
  { key: 'camel', en: 'Camel', ar: 'جمل', svg: '<path d="M8 40c0-8 6-12 10-12 2-8 6-12 10-12s6 6 8 10c2-4 4-6 8-6 5 0 8 6 8 12l2-12c1-4 6-6 8-2l-2 4-4 18c-1 4-4 6-8 6H12c-2 0-4-2-4-6z" fill="#E2B271" stroke="#7A5A3A" stroke-width="3" stroke-linejoin="round"/><path d="M14 46v12M22 46v12M42 46v12M50 46v12" stroke="#7A5A3A" stroke-width="3.5" stroke-linecap="round"/><circle cx="57" cy="23" r="1.6" fill="#2A211B"/>' },
  { key: 'chicken', en: 'Chicken', ar: 'دجاجة', svg: '<path d="M18 30c0-9 6-14 13-14 6 0 10 4 10 10 6 0 15 4 15 14 0 10-9 16-20 16S12 50 12 40c0-4 2-8 6-10z" fill="#fff" stroke="#7A5A3A" stroke-width="3" stroke-linejoin="round"/><path d="M26 16c-1-5 3-8 5-5 1-4 6-3 5 1 3-1 5 3 2 5" fill="#C0392B" stroke="#8B2A1F" stroke-width="2"/><path d="M18 27l-8 3 8 3z" fill="#F2C063" stroke="#A8561A" stroke-width="2" stroke-linejoin="round"/><circle cx="25" cy="25" r="2.5" fill="#2A211B"/><path d="M28 56v6M38 56v6" stroke="#A8561A" stroke-width="3" stroke-linecap="round"/>' },
  { key: 'eye', en: 'Eye', ar: 'عين', svg: '<path d="M4 32c8-12 18-18 28-18s20 6 28 18c-8 12-18 18-28 18S12 44 4 32z" fill="#fff" stroke="#2A211B" stroke-width="3" stroke-linejoin="round"/><circle cx="32" cy="32" r="11" fill="#7A5A3A"/><circle cx="32" cy="32" r="5" fill="#2A211B"/><circle cx="35" cy="29" r="2" fill="#fff"/>' },
  { key: 'hand', en: 'Hand', ar: 'يد', svg: '<path d="M22 58c-6-4-10-12-12-20-1-3 3-5 5-2l5 7V12c0-3 5-3 5 0v18-22c0-3 5-3 5 0v22-20c0-3 5-3 5 0v20-16c0-3 5-3 5 0v26c0 8-3 14-8 18z" fill="#E9B97A" stroke="#7A5A3A" stroke-width="3" stroke-linejoin="round"/>' },
  { key: 'ball', en: 'Ball', ar: 'كرة', svg: '<circle cx="32" cy="32" r="24" fill="#fff" stroke="#2A211B" stroke-width="3"/><path d="M32 22l9 6-3 10H26l-3-10z" fill="#2A211B"/><path d="M32 22V9M41 28l12-4M38 38l7 11M26 38l-7 11M23 28l-12-4" stroke="#2A211B" stroke-width="2.5"/>' },
  { key: 'door', en: 'Door', ar: 'باب', svg: '<rect x="8" y="6" width="48" height="52" fill="#F4D9B8" stroke="#A8561A" stroke-width="3"/><path d="M16 58V26a16 16 0 0 1 32 0v32z" fill="#1D4E89" stroke="#163D6B" stroke-width="2"/><path d="M8 14l6-6 6 6 6-6 6 6 6-6 6 6 6-6 6 6" fill="none" stroke="#2F7D4F" stroke-width="2.5"/><circle cx="40" cy="42" r="2.5" fill="#F2C063"/><path d="M32 12v14M24 18h16" stroke="#F2C063" stroke-width="2"/>' },
];

window.PHRASES = [
  { key: 'p_love', en: 'I love you', ar: 'أحبك' },
  { key: 'p_morning', en: 'Good morning', ar: 'صباح الخير' },
  { key: 'p_night', en: 'Good night', ar: 'تصبح على خير' },
  { key: 'p_thanks', en: 'Thank you', ar: 'شكراً' },
  { key: 'p_howareyou', en: 'How are you?', ar: 'كيف حالك؟' },
  { key: 'p_hungry', en: "I'm hungry", ar: 'أنا جوعان' },
  { key: 'p_come', en: 'Come here', ar: 'تعال هنا' },
  { key: 'p_welldone', en: 'Well done', ar: 'أحسنت' },
  { key: 'p_eat', en: 'Come and eat', ar: 'تعال كُل' },
  { key: 'p_miss', en: 'I miss you', ar: 'اشتقت لك' },
];

// "Family detective" questions about the parent's childhood. {B} is replaced by the parent's title.
window.DETECTIVE = [
  { key: 'd_age', en: 'What was {B} like when he was my age?', ar: 'كيف كان بابا وهو في عمري؟' },
  { key: 'd_games', en: 'What games did {B} play as a kid?', ar: 'ما الألعاب التي كان بابا يلعبها وهو صغير؟' },
  { key: 'd_trouble', en: 'Did {B} ever get into trouble? What happened?', ar: 'هل وقع بابا في مشكلة وهو صغير؟ ماذا حدث؟' },
  { key: 'd_food', en: "What was {B}'s favourite food?", ar: 'ما كان الأكل المفضل عند بابا وهو صغير؟' },
  { key: 'd_funny', en: 'What is the funniest thing {B} ever did?', ar: 'ما أطرف شيء فعله بابا وهو صغير؟' },
  { key: 'd_school', en: 'What was {B} like at school?', ar: 'كيف كان بابا في المدرسة؟' },
  { key: 'd_dream', en: 'What did {B} want to be when he grew up?', ar: 'ماذا كان بابا يريد أن يصبح عندما يكبر؟' },
  { key: 'd_house', en: 'What was your house like when {B} was little?', ar: 'كيف كان بيتكم عندما كان بابا صغيراً؟' },
  { key: 'd_eid', en: 'What did the family do on Eid?', ar: 'ماذا كانت العائلة تفعل في العيد؟' },
  { key: 'd_village', en: 'Tell me about our village in Nubia', ar: 'احكِ لي عن بلدنا في النوبة' },
  { key: 'd_song', en: 'What Nubian song did you sing to {B}?', ar: 'ما الأغنية النوبية التي كنتم تغنونها لبابا؟' },
  { key: 'd_meet', en: 'How did you and Grandpa/Grandma meet?', ar: 'كيف تعرّفتما على بعض؟' },
];
