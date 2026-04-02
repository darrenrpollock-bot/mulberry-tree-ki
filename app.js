// The Mulberry Tree — KI Visitor Guide App
import {
  PROPERTY, INTERESTS, ATTRACTIONS, RESTAURANTS, PRACTICAL, LOCAL_TIPS,
  INTEREST_IMAGES, CHECKLIST, EMERGENCY_CONTACTS, SEASON_GUIDE,
} from './data.js';

// ─── STATE ──────────────────────────────────────────────────────────────────
let state = {
  step: 'welcome',       // welcome | days | interests | itinerary | plan
  days: 0,
  interests: [],         // selected interest ids
  itinerary: [],         // { day, slots: [{time, item}] }
  currentDay: 1,
  expandedItem: null,
};

// ─── DOM REFS ───────────────────────────────────────────────────────────────
const app = document.getElementById('app');

// ─── HELPERS ────────────────────────────────────────────────────────────────
const $ = (tpl) => {
  const el = document.createElement('div');
  el.innerHTML = tpl.trim();
  return el.firstElementChild;
};

const plural = (n, word) => `${n} ${word}${n !== 1 ? 's' : ''}`;

const catLabel = (cat) => ({
  wildlife: 'Wildlife & Animals',
  nature: 'Nature & Scenery',
  beaches: 'Beaches & Swimming',
  food: 'Food & Wine',
  adventure: 'Adventure & Activity',
}[cat] || cat);

const catColor = (cat) => ({
  wildlife: '#8B5E3C',
  nature: '#2D6A4F',
  beaches: '#1A6999',
  food: '#8B1A1A',
  adventure: '#5C3D8F',
}[cat] || '#444');

const catBg = (cat) => ({
  wildlife: '#FDF0E0',
  nature: '#E8F5E9',
  beaches: '#E3F2FD',
  food: '#FFF0F0',
  adventure: '#F3E8FF',
}[cat] || '#f5f5f5');

const interestIcon = (id) => INTERESTS.find(i => i.id === id)?.icon || '📌';
const interestLabel = (id) => INTERESTS.find(i => i.id === id)?.label || id;

const filteredAttractions = () =>
  ATTRACTIONS.filter(a => state.interests.includes(a.category));

const dayNames = (n) => `Day ${n}`;

const DAY_HINTS = {
  1: 'Highlights only',
  2: 'Classic KI',
  3: 'Great intro',
  4: 'Well-rounded',
  5: 'Go deeper',
  6: 'Nearly all of it',
  7: 'Full explorer',
};

// ─── ITINERARY BUILDER ─────────────────────────────────────────────────────
function generateItinerary(days, interestIds) {
  const filtered = ATTRACTIONS.filter(a => interestIds.includes(a.category));
  const itinerary = [];
  const usedIds = new Set();
  const restaurants = RESTAURANTS.slice(0, 3);

  for (let d = 1; d <= days; d++) {
    const daySlots = [];

    // Morning activity
    const morning = filtered.find(a =>
      !usedIds.has(a.id) &&
      ['nature', 'wildlife', 'adventure'].includes(a.category)
    );
    if (morning) {
      usedIds.add(morning.id);
      daySlots.push({
        time: '9:00 AM',
        label: 'Morning Activity',
        item: morning,
        icon: '🌅',
      });
    }

    // Lunch
    const lunch = restaurants[(d - 1) % restaurants.length];
    if (lunch) {
      daySlots.push({
        time: '12:30 PM',
        label: 'Lunch',
        item: { ...lunch, type: 'Restaurant', category: 'food' },
        icon: '🍽️',
      });
    }

    // Afternoon activity
    const afternoon = filtered.find(a =>
      !usedIds.has(a.id) &&
      ['beaches', 'nature', 'wildlife'].includes(a.category)
    );
    if (afternoon) {
      usedIds.add(afternoon.id);
      daySlots.push({
        time: '2:30 PM',
        label: 'Afternoon Activity',
        item: afternoon,
        icon: '☀️',
      });
    }

    // Evening
    if (d === 1) {
      daySlots.push({
        time: '6:00 PM',
        label: 'Evening',
        item: { name: "King's Coat Wharf — Sunset", type: 'Local Tip', category: 'nature',
          description: "Take a 5-minute walk to the historic King's Coat Wharf. Watch the sun dip over Nepean Bay. Bring a blanket and your favourite drink.", highlight: true },
        icon: '🌅',
      });
    } else if (d === 2) {
      daySlots.push({
        time: '6:00 PM',
        label: 'Evening',
        item: { name: 'Night Spotlighting Tour', type: 'Activity', category: 'wildlife',
          description: "Book a guided 4WD night tour. See koalas, KI kangaroos, Tammar wallabies, and more in the wild.", highlight: true, link: 'https://www.kiwildlifepark.com.au' },
        icon: '🔦',
      });
    } else {
      daySlots.push({
        time: '6:30 PM',
        label: 'Evening',
        item: { name: 'Dinner at The Queenscliffe Family Hotel', type: 'Restaurant', category: 'food',
          description: "Relaxed pub dining in the heart of Kingscote. Great for winding down after a big day.", highlight: false },
        icon: '🍺',
      });
    }

    itinerary.push({ day: d, slots: daySlots });
  }

  return itinerary;
}

// ─── STEP PROGRESS ──────────────────────────────────────────────────────────
function renderStepProgress(activeStep) {
  const steps = [
    { key: 'days',      label: 'Days' },
    { key: 'interests', label: 'Interests' },
    { key: 'itinerary', label: 'Itinerary' },
    { key: 'plan',      label: 'Plan' },
  ];
  const activeIdx = steps.findIndex(s => s.key === activeStep);
  return `
    <div class="step-progress">
      ${steps.map((s, i) => {
        const cls = i < activeIdx ? 'completed' : i === activeIdx ? 'active' : '';
        const dot = i < activeIdx ? '✓' : (i + 1);
        return `
          <div class="progress-step ${cls}">
            <div class="progress-dot">${dot}</div>
            <div class="progress-label">${s.label}</div>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

// ─── RENDER ─────────────────────────────────────────────────────────────────
function render() {
  app.classList.remove('page-enter');
  // Force reflow to restart animation
  void app.offsetWidth;
  app.classList.add('page-enter');

  switch (state.step) {
    case 'welcome':    return renderWelcome();
    case 'days':       return renderDays();
    case 'interests':  return renderInterests();
    case 'itinerary':  return renderItinerary();
    case 'plan':       return renderPlan();
    default:           return renderWelcome();
  }
}

// ─── WELCOME ─────────────────────────────────────────────────────────────────
function renderWelcome() {
  const highlightItems = [
    { name: "Seal Bay", dist: "45 min drive", img: "https://images.unsplash.com/photo-1559454403-b8fb88521f11?w=600&q=80" },
    { name: "Remarkable Rocks", dist: "2 hr drive", img: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600&q=80" },
    { name: "Vivonne Bay", dist: "1 hr drive", img: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&q=80" },
  ];

  app.innerHTML = '';
  app.appendChild($(`
    <div class="welcome">

      <!-- HERO -->
      <div class="welcome-hero">
        <div class="hero-overlay"></div>
        <div class="hero-content">
          <div class="welcome-badge">✦ Kangaroo Island, South Australia</div>
          <h1>The Mulberry Tree</h1>
          <p class="welcome-sub">7 Wilton Street, Kingscote</p>
          <p class="welcome-tagline">Your home base for exploring magical KI</p>
          <div class="hero-actions">
            <button class="btn-hero" id="btn-start">Build Your Itinerary →</button>
            <button class="btn-hero btn-hero-outline" id="btn-explore">Browse All Attractions</button>
          </div>
        </div>
        <div class="hero-scroll">
          <span>Scroll</span>
          <span class="hero-scroll-chevron">⌄</span>
        </div>
      </div>

      <!-- QUICK STATS -->
      <div class="quick-stats">
        <span class="quick-stat">🦘 450+ native species</span>
        <span class="quick-stat">🏖️ 65+ beaches</span>
        <span class="quick-stat">🍷 8 wineries within 1 hr</span>
        <span class="quick-stat">🌿 Flinders Chase NP</span>
      </div>

      <!-- BODY SECTIONS -->
      <div class="welcome-body">

        <!-- HIGHLIGHT CARDS -->
        <div class="welcome-highlights-section">
          <h2 class="section-title">Must-See Experiences</h2>
          <div class="highlights-grid">
            ${highlightItems.map(h => `
              <div class="highlight-card">
                <img src="${h.img}" alt="${h.name}" loading="lazy">
                <div class="highlight-card-overlay"></div>
                <div class="highlight-card-body">
                  <div class="highlight-card-name">${h.name}</div>
                  <div class="highlight-card-dist">${h.dist}</div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- CTA ACTIONS -->
        <div class="welcome-actions">
          <button class="btn-primary btn-lg btn-full" id="btn-start-2">Plan My KI Itinerary →</button>
          <button class="btn-ghost btn-full" id="btn-explore-2">Or Browse All Attractions</button>
        </div>

        <!-- LOCAL TIPS -->
        <div class="welcome-local">
          <h2 class="section-title">🌟 Local's Tips</h2>
          <div class="tips-grid">
            ${LOCAL_TIPS.map(t => `
              <div class="tip-card">
                <div class="tip-icon">${t.icon}</div>
                <div class="tip-body">
                  <strong>${t.title}</strong>
                  <p>${t.description}</p>
                  <span class="tip-location">📍 ${t.location}</span>
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- BEFORE YOU ARRIVE CHECKLIST -->
        <div class="checklist-section">
          <div class="checklist-header">
            <span style="font-size:1.4rem">✅</span>
            <h3>Before You Arrive</h3>
          </div>
          <div class="checklist-list">
            ${CHECKLIST.map(item => `
              <div class="checklist-item">
                <span class="checklist-icon">${item.icon}</span>
                <span class="checklist-text">${item.text}</span>
                ${item.link ? `<a class="checklist-link" href="${item.link}" target="_blank" rel="noopener">Book now →</a>` : ''}
              </div>
            `).join('')}
          </div>
        </div>

      </div>
    </div>
  `));

  document.getElementById('btn-start')?.addEventListener('click', () => setStep('days'));
  document.getElementById('btn-start-2')?.addEventListener('click', () => setStep('days'));
  document.getElementById('btn-explore')?.addEventListener('click', () => { state.interests = INTERESTS.map(i => i.id); state.step = 'itinerary'; render(); });
  document.getElementById('btn-explore-2')?.addEventListener('click', () => { state.interests = INTERESTS.map(i => i.id); state.step = 'itinerary'; render(); });
}

// ─── DAYS ────────────────────────────────────────────────────────────────────
function renderDays() {
  app.innerHTML = '';
  app.appendChild($(`
    <div class="step-container">
      ${renderStepProgress('days')}
      <div class="step-header">
        <button class="btn-back" id="btn-back">← Back</button>
        <h2>How many days are you staying?</h2>
        <p class="step-sub">We'll build the perfect KI itinerary for your stay</p>
      </div>
      <div class="days-grid">
        ${[1,2,3,4,5,6,7].map(d => `
          <button class="day-card ${state.days === d ? 'selected' : ''}" data-days="${d}">
            <span class="day-num">${d}</span>
            <span class="day-label">${plural(d, 'day')}</span>
            <span class="day-hint">${DAY_HINTS[d]}</span>
          </button>
        `).join('')}
      </div>
      <div class="step-footer">
        <button class="btn-primary btn-full" id="btn-next" ${!state.days ? 'disabled' : ''}>Next: Choose Interests →</button>
      </div>
    </div>
  `));

  document.getElementById('btn-back')?.addEventListener('click', () => setStep('welcome'));
  document.querySelectorAll('.day-card').forEach(btn => {
    btn.addEventListener('click', () => {
      state.days = parseInt(btn.dataset.days);
      render();
    });
  });
  document.getElementById('btn-next')?.addEventListener('click', () => setStep('interests'));
}

// ─── INTERESTS ───────────────────────────────────────────────────────────────
function renderInterests() {
  app.innerHTML = '';
  app.appendChild($(`
    <div class="step-container">
      ${renderStepProgress('interests')}
      <div class="step-header">
        <button class="btn-back" id="btn-back">← Back</button>
        <h2>What are you into?</h2>
        <p class="step-sub">Select all that apply — we'll tailor your itinerary</p>
      </div>
      <div class="interests-grid">
        ${INTERESTS.map(i => `
          <button class="interest-card ${state.interests.includes(i.id) ? 'selected' : ''}" data-id="${i.id}">
            <div class="interest-photo" style="background-image: url('${INTEREST_IMAGES[i.id]}')"></div>
            <div class="interest-body">
              <div class="interest-label">${i.icon} ${i.label}</div>
              <div class="interest-desc">${i.description}</div>
            </div>
            <div class="interest-check">✓</div>
          </button>
        `).join('')}
      </div>
      <div class="step-footer">
        <button class="btn-primary btn-full" id="btn-next" ${!state.interests.length ? 'disabled' : ''}>
          Build My Itinerary →
        </button>
      </div>
    </div>
  `));

  document.getElementById('btn-back')?.addEventListener('click', () => setStep('days'));
  document.querySelectorAll('.interest-card').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      if (state.interests.includes(id)) {
        state.interests = state.interests.filter(i => i !== id);
      } else {
        state.interests.push(id);
      }
      render();
    });
  });
  document.getElementById('btn-next')?.addEventListener('click', () => {
    state.itinerary = generateItinerary(state.days, state.interests);
    setStep('itinerary');
  });
}

// ─── ITINERARY ───────────────────────────────────────────────────────────────
function renderItinerary() {
  app.innerHTML = '';
  app.appendChild($(`
    <div class="itinerary-page">
      ${renderStepProgress('itinerary')}
      <div class="step-header">
        <button class="btn-back" id="btn-back">← Start Over</button>
        <h2>Your KI Itinerary</h2>
        <p class="step-sub">${state.days} ${plural(state.days, 'day')} · ${state.interests.map(id => interestIcon(id)).join(' ')}</p>
      </div>

      <div class="day-tabs">
        ${state.itinerary.map(day => `
          <button class="day-tab ${state.currentDay === day.day ? 'active' : ''}" data-day="${day.day}">
            ${dayNames(day.day)}
          </button>
        `).join('')}
      </div>

      <div class="day-slots" id="day-slots">
        ${renderDaySlots(state.currentDay)}
      </div>

      <div class="itinerary-actions">
        <button class="btn-primary btn-lg btn-full" id="btn-view-plan">View Full Plan →</button>
      </div>
    </div>
  `));

  document.getElementById('btn-back')?.addEventListener('click', () => { state.step = 'welcome'; render(); });
  document.querySelectorAll('.day-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      state.currentDay = parseInt(btn.dataset.day);
      document.getElementById('day-slots').innerHTML = renderDaySlots(state.currentDay);
    });
  });
  document.getElementById('btn-view-plan')?.addEventListener('click', () => setStep('plan'));
}

function renderDaySlots(dayNum) {
  const day = state.itinerary.find(d => d.day === dayNum);
  if (!day) return '';
  return day.slots.map((slot, idx) => `
    <div class="slot" data-slot="${dayNum}-${idx}">
      <div class="slot-time">${slot.time}</div>
      <div class="slot-content" style="border-left-color: ${catColor(slot.item.category)}; background: ${catBg(slot.item.category)}30;">
        <div class="slot-top">
          <div class="slot-icon">${slot.icon}</div>
          <div class="slot-body">
            <div class="slot-label">${slot.label}</div>
            <div class="slot-name">${slot.item.name}</div>
            <div class="slot-meta">
              <span class="slot-cat">${catLabel(slot.item.category)}</span>
              ${slot.item.driveFromKingscote && slot.item.driveFromKingscote !== '0' ? `<span class="slot-drive">🚗 ${slot.item.driveFromKingscote}</span>` : ''}
              ${slot.item.duration ? `<span class="slot-dur">⏱ ${slot.item.duration}</span>` : ''}
              ${slot.item.cost ? `<span class="slot-cost">${slot.item.cost}</span>` : ''}
            </div>
            <div class="slot-desc">${slot.item.description}</div>
            ${slot.item.tip ? `<div class="slot-tip">💡 ${slot.item.tip}</div>` : ''}
            ${slot.item.highlight ? '<span class="slot-highlight">★ Recommended</span>' : ''}
          </div>
          ${slot.item.image ? `<img class="slot-img" src="${slot.item.image}" alt="${slot.item.name}" loading="lazy">` : ''}
        </div>
      </div>
    </div>
  `).join('');
}

// ─── PLAN ────────────────────────────────────────────────────────────────────
function renderPlan() {
  app.innerHTML = '';
  app.appendChild($(`
    <div class="plan-page">
      ${renderStepProgress('plan')}
      <div class="step-header">
        <button class="btn-back" id="btn-back">← Back to Itinerary</button>
        <h2>Your Complete KI Plan</h2>
        <p class="step-sub">${PROPERTY.name} · ${PROPERTY.address}</p>
      </div>

      <!-- DAY-BY-DAY PLAN -->
      <div class="plan-days">
        ${state.itinerary.map(day => `
          <div class="plan-day">
            <h3 class="plan-day-title">${dayNames(day.day)}</h3>
            ${day.slots.map(slot => `
              <div class="plan-slot">
                <div class="plan-time">${slot.time}</div>
                <div class="plan-details">
                  <div class="plan-slot-icon">${slot.icon}</div>
                  <div>
                    <div class="plan-label">${slot.label}</div>
                    <div class="plan-name">${slot.item.name}</div>
                    <div class="plan-meta">
                      ${slot.item.driveFromKingscote && slot.item.driveFromKingscote !== '0' ? `🚗 ${slot.item.driveFromKingscote}` : ''}
                      ${slot.item.duration ? ` · ⏱ ${slot.item.duration}` : ''}
                    </div>
                  </div>
                </div>
              </div>
            `).join('')}
          </div>
        `).join('')}
      </div>

      <!-- PRACTICAL INFO -->
      <div class="plan-practical">
        <h3>📋 Getting Here & Around</h3>
        <div class="practical-grid">
          <div class="practical-card">
            <h4>🚢 SeaLink Ferry</h4>
            <p><strong>Cape Jervis → Penneshaw</strong> (~45 min). Book at <a href="https://www.sealink.com.au" target="_blank">sealink.com.au</a></p>
            <p>Book your vehicle separately — spaces are limited in peak season (Dec–Jan).</p>
          </div>
          <div class="practical-card">
            <h4>✈️ Fly QantasLink</h4>
            <p><strong>Adelaide → Kingscote Airport</strong> (~30 min). Book at <a href="https://www.qantas.com" target="_blank">qantas.com</a></p>
            <p>Car hire available at the airport. Book ahead in summer.</p>
          </div>
          <div class="practical-card">
            <h4>🚗 Getting Around</h4>
            <p>A hire car is essential — KI is ~155km east-west with minimal public transport. Book from Europcar, Budget, or local operators.</p>
          </div>
          <div class="practical-card">
            <h4>⛽ Fuel & Essentials</h4>
            <p>Fill up in Kingscote before heading west — no fuel past Flinders Chase. Download offline maps. Telstra has best coverage.</p>
          </div>
        </div>
      </div>

      <!-- DISTANCES FROM KINGSCOTE -->
      <div class="distances-section">
        <h3>📍 Distances from The Mulberry Tree</h3>
        <div class="distances-table">
          ${PRACTICAL.distancesFromKingscote.map(d => `
            <div class="distance-row">
              <span class="distance-dest">${d.destination}</span>
              <span class="distance-time">🚗 ${d.drive}</span>
            </div>
          `).join('')}
        </div>
      </div>

      <!-- SEASON GUIDE -->
      <div class="season-section">
        <h3>🗓️ When to Visit</h3>
        <div class="season-grid">
          ${SEASON_GUIDE.map(s => `
            <div class="season-card" style="border-top-color: ${s.color};">
              <div class="season-header">
                <span class="season-icon">${s.icon}</span>
                <div>
                  <div class="season-name">${s.season}</div>
                  <div class="season-months">${s.months}</div>
                </div>
              </div>
              <div class="season-desc">${s.desc}</div>
            </div>
          `).join('')}
        </div>
      </div>

      <!-- EMERGENCY & USEFUL CONTACTS -->
      <div class="emergency-section">
        <h3>📞 Useful Numbers</h3>
        <div class="emergency-card">
          ${EMERGENCY_CONTACTS.map(c => `
            <div class="emergency-row ${c.emergency ? 'is-emergency' : ''}">
              <span class="emergency-label">${c.label}</span>
              <a class="emergency-number" href="tel:${c.number.replace(/\s/g,'')}">${c.number}</a>
            </div>
          `).join('')}
        </div>
      </div>

      <!-- FOOTER -->
      <div class="plan-footer">
        <p class="plan-property">📍 ${PROPERTY.name} · ${PROPERTY.address} · Kangaroo Island, SA</p>
        <button class="btn-share" id="btn-share">📋 Copy Plan Summary</button>
        <button class="btn-ghost" id="btn-restart">Start Over</button>
      </div>
    </div>
  `));

  document.getElementById('btn-back')?.addEventListener('click', () => setStep('itinerary'));
  document.getElementById('btn-restart')?.addEventListener('click', () => {
    state = { step: 'welcome', days: 0, interests: [], itinerary: [], currentDay: 1, expandedItem: null };
    render();
  });
  document.getElementById('btn-share')?.addEventListener('click', () => {
    const lines = [`${PROPERTY.name} — Kangaroo Island Itinerary\n`];
    state.itinerary.forEach(day => {
      lines.push(`--- Day ${day.day} ---`);
      day.slots.forEach(slot => lines.push(`${slot.time}  ${slot.item.name}`));
      lines.push('');
    });
    navigator.clipboard?.writeText(lines.join('\n')).then(() => {
      const btn = document.getElementById('btn-share');
      if (btn) { btn.textContent = '✓ Copied!'; setTimeout(() => { btn.textContent = '📋 Copy Plan Summary'; }, 2000); }
    });
  });
}

// ─── NAV ─────────────────────────────────────────────────────────────────────
function setStep(step) {
  state.step = step;
  if (step === 'welcome') {
    state.days = 0;
    state.interests = [];
    state.itinerary = [];
    state.currentDay = 1;
  }
  render();
}

// ─── INIT ───────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', render);
