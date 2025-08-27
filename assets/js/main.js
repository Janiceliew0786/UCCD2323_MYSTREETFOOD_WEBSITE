
// ---- Navbar Active State ----
(function setActiveNav(){
  const path = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.navbar .nav-link').forEach(a=>{
    if(a.getAttribute('href') === path){ a.classList.add('active'); }
  });
})();

// ---- Cookie: spice preference ----
// Simple cookie helpers
function setCookie(name, value, days=365){
  const d = new Date();
  d.setTime(d.getTime() + (days*24*60*60*1000));
  document.cookie = `${name}=${value};expires=${d.toUTCString()};path=/`;
}
function getCookie(name){
  const n = name + "=";
  const decodedCookie = decodeURIComponent(document.cookie);
  const ca = decodedCookie.split(';');
  for(let c of ca){
    while(c.charAt(0) == ' '){ c = c.substring(1); }
    if(c.indexOf(n) == 0){ return c.substring(n.length, c.length); }
  }
  return "";
}

function initPrefBanner(){
  const pref = getCookie('spicePref');
  const banner = document.getElementById('prefBanner');
  const display = document.getElementById('prefDisplay');
  if(pref){
    display.textContent = pref;
  } else {
    banner.style.display = 'block';
  }
  document.getElementById('savePrefBtn')?.addEventListener('click', ()=>{
    const val = document.getElementById('spiceSelect').value;
    setCookie('spicePref', val, 365);
    document.getElementById('prefDisplay').textContent = val;
    const alert = bootstrap.Alert.getOrCreateInstance(document.getElementById('prefBanner'));
    alert.close();
  });
}
document.addEventListener('DOMContentLoaded', initPrefBanner);

// ---- Local Storage: Favourites ----
function getFavourites(){
  try { return JSON.parse(localStorage.getItem('favourites')||"[]"); } catch(e){ return []; }
}
function saveFavourites(list){ localStorage.setItem('favourites', JSON.stringify(list)); }

function addFavourite(name){
  const favs = getFavourites();
  if(!favs.includes(name)){
    favs.push(name);
    saveFavourites(favs);
    alert(`Added to favourites: ${name}`);
  } else {
    alert(`${name} is already in favourites.`);
  }
}

$(document).on('click', '.add-fav', function(e){
  e.preventDefault();
  const name = $(this).data('name');
  addFavourite(name);
});

$('#viewFavourites').on('click', function(e){
  e.preventDefault();
  const favs = getFavourites();
  if(favs.length===0){ alert('No favourites yet.'); return; }
  alert('Your favourites:\\n- ' + favs.join('\\n- '));
});

// ---- Session Storage: current viewing vendor ----
$(document).on('click', '.set-current', function(e){
  e.preventDefault();
  const name = $(this).data('name');
  sessionStorage.setItem('currentVendor', name);
  alert(`Current vendor set: ${name}`);
});

// ---- Foods Page: TheMealDB API (no key required) ----
async function loadMalaysianMeals(){
  const listEl = document.getElementById('list');
  if(!listEl) return;
  listEl.innerHTML = '<div class="text-center text-muted py-4">Loading Malaysian dishes…</div>';
  try{
    // Filter meals by area=Malaysian
    const res = await fetch('https://www.themealdb.com/api/json/v1/1/filter.php?a=Malaysian');
    const data = await res.json();
    let meals = (data.meals || []);
    // Search filter
    const searchInput = document.getElementById('searchInput');
    function render(mealsToShow){
      listEl.innerHTML = mealsToShow.map(m => `
        <div class="col-md-4">
          <div class="card h-100 shadow-sm">
            <img src="${m.strMealThumb}" class="card-img-top" alt="${m.strMeal}">
            <div class="card-body d-flex flex-column">
              <h5 class="card-title">${m.strMeal}</h5>
              <div class="mt-auto d-flex gap-2">
                <button class="btn btn-outline-danger btn-sm" data-id="${m.idMeal}" data-action="details"><i class="bi bi-info-circle me-1"></i>Details</button>
                <a href="#" class="btn btn-danger btn-sm add-fav" data-name="${m.strMeal}"><i class="bi bi-heart-fill me-1"></i>Favourite</a>
              </div>
            </div>
          </div>
        </div>
      `).join('');
    }
    render(meals);
    searchInput?.addEventListener('input', (e)=>{
      const q = e.target.value.toLowerCase();
      const filtered = meals.filter(m => m.strMeal.toLowerCase().includes(q));
      render(filtered);
    });
    // Details handler
    listEl.addEventListener('click', async (e)=>{
      const btn = e.target.closest('button[data-action="details"]');
      if(!btn) return;
      const id = btn.getAttribute('data-id');
      const res2 = await fetch(`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${id}`);
      const data2 = await res2.json();
      const meal = data2.meals && data2.meals[0];
      if(meal){
        // Save current viewing meal name in session
        sessionStorage.setItem('currentMeal', meal.strMeal);
        document.getElementById('mealTitle').textContent = meal.strMeal;
        document.getElementById('mealThumb').src = meal.strMealThumb;
        document.getElementById('mealInstructions').textContent = meal.strInstructions || 'No instructions available.';
        const vidBtn = document.getElementById('mealVideo');
        if(meal.strYoutube){
          vidBtn.style.display='inline-block';
          vidBtn.href = meal.strYoutube;
        } else {
          vidBtn.style.display='none';
        }
        const modal = new bootstrap.Modal(document.getElementById('mealModal'));
        modal.show();
      }
    });
  }catch(err){
    listEl.innerHTML = '<div class="text-danger">Failed to load meals. Please check your internet connection.</div>';
    console.error(err);
  }
}
document.addEventListener('DOMContentLoaded', loadMalaysianMeals);

// ---- Vendors Page: Open-Meteo Weather (no key required) ----
async function loadWeatherCards(){
  document.querySelectorAll('.weather').forEach(async (el)=>{
    const lat = el.getAttribute('data-lat');
    const lon = el.getAttribute('data-lon');
    try{
      const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`);
      const data = await res.json();
      const cw = data.current_weather;
      el.innerHTML = `<div class="small">Current: ${cw.temperature}&deg;C · Wind ${cw.windspeed} km/h</div>`;
    }catch(e){
      el.innerHTML = '<div class="text-danger small">Weather unavailable</div>';
    }
  });
}
document.addEventListener('DOMContentLoaded', loadWeatherCards);

// ---- Contact form (demo) ----
$('#contactForm').on('submit', function(e){
  e.preventDefault();
  const name = $('#name').val().trim();
  const email = $('#email').val().trim();
  const msg = $('#message').val().trim();
  if(!name || !email || !msg){ alert('Please fill in all fields.'); return; }
  alert('Thanks for your message, ' + name + '! (Demo only)');
  this.reset();
});
