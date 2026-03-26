// The Mulberry Tree — KI Visitor Guide App
import {
  PROPERTY, INTERESTS, ATTRACTIONS, RESTAURANTS, PRACTICAL, LOCAL_TIPS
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

const dayNames = (n) => {
  if (n === 1) return 'Day 1';
  if (n <= 7) return `Day ${n}`;
  return `Day ${n}`;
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

// ─── RENDER ─────────────────────────────────────────────────────────────────
function render() {
  switch (state.step) {
    case 'welcome':    return renderWelcome();
    case 'days':       return renderDays();
    case 'interests':  return renderInterests();
    case 'itinerary':  return renderItinerary();
    case 'plan':       return renderPlan();
    default:           return renderWelcome();
  }
}

function renderWelcome() {
  app.innerHTML = '';
  app.appendChild($(`
    <div class="welcome">
      <div class="welcome-hero">
        <div class="welcome-badge">Kangaroo Island</div>
        <h1>The Mulberry Tree</h1>
        <p class="welcome-sub">7 Wilton Street, Kingscote</p>
        <p class="welcome-tagline">Your home base for exploring magical Kangaroo Island</p>
      </div>

      <div class="welcome-highlights">
        <div class="highlight-item">
          <span class="highlight-icon">🌅</span>
          <span>Sunrise at King's Coat Wharf — 5 min walk</span>
        </div>
        <div class="highlight-item">
          <span class="highlight-icon">🦁</span>
          <span>Seal Bay Conservation Park — 45 min drive</span>
        </div>
        <div class="highlight-item">
          <span class="highlight-icon">🍷</span>
          <span>KI's best wineries — all within 1 hr</span>
        </div>
      </div>

      <div class="welcome-actions">
        <button class="btn-primary btn-lg" id="btn-start">Build Your Itinerary →</button>
        <button class="btn-ghost" id="btn-explore">Or Browse All Attractions</button>
      </div>

      <div class="welcome-local">
        <h3>🌟 Local's Tips</h3>
        <div class="tips-grid">
          ${LOCAL_TIPS.map(t => `
            <div class="tip-card">
              <div class="tip-icon">${t.icon}</div>
              <div class="tip-body">
                <strong>${t.title}</strong>
                <p>${t.description}</p>
                <span class="tip-location">${t.location}</span>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `));

  document.getElementById('btn-start')?.addEventListener('click', () => setStep('days'));
  document.getElementById('btn-explore')?.addEventListener('click', () => { state.interests = INTERESTS.map(i => i.id); state.step = 'itinerary'; render(); });
}

function renderDays() {
  app.innerHTML = '';
  app.appendChild($(`
    <div class="step-container">
      <div class="step-header">
        <button class="btn-back" id="btn-back">← Back</button>
        <h2>How many days are you staying?</h2>
      </div>
      <div class="days-grid">
        ${[1,2,3,4,5,6,7].map(d => `
          <button class="day-card ${state.days === d ? 'selected' : ''}" data-days="${d}">
            <span class="day-num">${d}</span>
            <span class="day-label">${plural(d, 'day')}</span>
          </button>
        `).join('')}
      </div>
      <div class="step-footer">
        <button class="btn-primary" id="btn-next" ${!state.days ? 'disabled' : ''}>Next →</button>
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

function renderInterests() {
  app.innerHTML = '';
  app.appendChild($(`
    <div class="step-container">
      <div class="step-header">
        <button class="btn-back" id="btn-back">← Back</button>
        <h2>What are you into?</h2>
        <p class="step-sub">Select all that apply — we'll tailor your itinerary</p>
      </div>
      <div class="interests-grid">
        ${INTERESTS.map(i => `
          <button class="interest-card ${state.interests.includes(i.id) ? 'selected' : ''}" data-id="${i.id}">
            <div class="interest-icon">${i.icon}</div>
            <div class="interest-label">${i.label}</div>
            <div class="interest-desc">${i.description}</div>
            <div class="interest-check">${state.interests.includes(i.id) ? '✓' : ''}</div>
          </button>
        `).join('')}
      </div>
      <div class="step-footer">
        <button class="btn-primary" id="btn-next" ${!state.interests.length ? 'disabled' : ''}>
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

function renderItinerary() {
  app.innerHTML = '';
  app.appendChild($(`
    <div class="itinerary-page">
      <div class="step-header">
        <button class="btn-back" id="btn-back">← Start Over</button>
        <h2>Your KI Itinerary</h2>
        <p class="step-sub">${state.days} ${plural(state.days, 'day')} · ${state.interests.length} interest${state.interests.length !== 1 ? 's' : ''} selected</p>
      </div>

      <div class="day-tabs">
        ${state.itinerary.map((day, idx) => `
          <button class="day-tab ${state.currentDay === day.day ? 'active' : ''}" data-day="${day.day}">
            ${dayNames(day.day)}
          </button>
        `).join('')}
      </div>

      <div class="day-slots" id="day-slots">
        ${renderDaySlots(state.currentDay)}
      </div>

      <div class="itinerary-actions">
        <button class="btn-primary btn-lg" id="btn-view-plan">View Full Plan →</button>
      </div>
    </div>
  `));

  document.getElementById('btn-back')?.addEventListener('click', () => { state.step = 'welcome'; render(); });
  document.querySelectorAll('.day-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      state.currentDay = parseInt(btn.dataset.day);
      document.getElementById('day-slots').innerHTML = renderDaySlots(state.currentDay);
      attachSlotListeners();
    });
  });
  document.getElementById('btn-view-plan')?.addEventListener('click', () => setStep('plan'));
  attachSlotListeners();
}

function renderDaySlots(dayNum) {
  const day = state.itinerary.find(d => d.day === dayNum);
  if (!day) return '';
  return day.slots.map((slot, idx) => `
    <div class="slot" data-slot="${dayNum}-${idx}">
      <div class="slot-time">${slot.time}</div>
      <div class="slot-content" style="border-left-color: ${catColor(slot.item.category)}; background: ${catBg(slot.item.category)}20;">
        <div class="slot-icon">${slot.icon}</div>
        <div class="slot-body">
          <div class="slot-label">${slot.label}</div>
          <div class="slot-name">${slot.item.name}</div>
          <div class="slot-meta">
            <span class="slot-cat">${catLabel(slot.item.category)}</span>
            ${slot.item.driveFromKingscote !== '0' && slot.item.driveFromKingscote ? `<span class="slot-drive">🚗 ${slot.item.driveFromKingscote}</span>` : ''}
            ${slot.item.duration ? `<span class="slot-dur">⏱ ${slot.item.duration}</span>` : ''}
          </div>
          <div class="slot-desc">${slot.item.description}</div>
          ${slot.item.tip ? `<div class="slot-tip">💡 ${slot.item.tip}</div>` : ''}
          ${slot.item.highlight ? '<span class="slot-highlight">★ Recommended</span>' : ''}
        </div>
      </div>
    </div>
  `).join('');
}

function attachSlotListeners() {
  // Nothing dynamic yet — slots are view-only for now
}

function renderPlan() {
  const dayCount = state.itinerary.length;
  app.innerHTML = '';
  app.appendChild($(`
    <div class="plan-page">
      <div class="step-header">
        <button class="btn-back" id="btn-back">← Back to Itinerary</button>
        <h2>Your Complete KI Plan</h2>
        <p class="step-sub">${PROPERTY.name} · ${PROPERTY.address}</p>
      </div>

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
                      ${slot.item.driveFromKingscote && slot.item.driveFromKingscote !== '0' ? `🚗 ${slot.item.driveFromKingscote} · ` : ''}
                      ${slot.item.duration || ''}
                    </div>
                  </div>
                </div>
              </div>
            `).join('')}
          </div>
        `).join('')}
      </div>

      <div class="plan-practical">
        <h3>📋 Practical Info</h3>
        <div class="practical-grid">
          <div class="practical-card">
            <h4>🚢 Getting Here</h4>
            <p><strong>SeaLink Ferry:</strong> Cape Jervis → Penneshaw (~45 min). Book at <a href="https://www.sealink.com.au" target="_blank">sealink.com.au</a></p>
            <p><strong>Fly:</strong> QantasLink Adelaide → Kingscote (~30 min). Book at <a href="https://www.qantas.com" target="_blank">qantas.com</a></p>
          </div>
          <div class="practical-card">
            <h4>🚗 Getting Around</h4>
            <p>Hire a car — essential for KI. Available at Kingscote Airport and Penneshaw ferry terminal. Book ahead in peak season.</p>
          </div>
          <div class="practical-card">
            <h4>⛽ Don't Forget</h4>
            <p>Fill up in Kingscote before heading west — no fuel past Flinders Chase. Download offline maps — phone coverage is limited outside Telstra.</p>
          </div>
        </div>
      </div>

      <div class="plan-footer">
        <p class="plan-property">📍 ${PROPERTY.name} · ${PROPERTY.address} · Kangaroo Island, SA</p>
        <button class="btn-ghost" id="btn-restart">Start Over</button>
      </div>
    </div>
  `));

  document.getElementById('btn-back')?.addEventListener('click', () => setStep('itinerary'));
  document.getElementById('btn-restart')?.addEventListener('click', () => {
    state = { step: 'welcome', days: 0, interests: [], itinerary: [], currentDay: 1, expandedItem: null };
    render();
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
