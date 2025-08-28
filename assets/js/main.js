// ---- Navbar Active State ----
(function setActiveNav() {
  const path = window.location.pathname.toLowerCase();
  document.querySelectorAll('.navbar .nav-link').forEach(a => {
    if (path.includes(a.getAttribute('href').toLowerCase())) {
      a.classList.add('active');
    }
  });
})();

// ---- Bootstrap form validation ----
(function () {
  'use strict';
  const forms = document.querySelectorAll('.needs-validation');
  Array.from(forms).forEach(form => {
    form.addEventListener('submit', event => {
      if (!form.checkValidity()) {
        event.preventDefault();
        event.stopPropagation();
      }
      form.classList.add('was-validated');
    }, false);
  });
})();

// ---- Cookie: spice preference ----
function setCookie(name, value, days = 365) {
  const d = new Date();
  d.setTime(d.getTime() + (days * 24 * 60 * 60 * 1000));
  document.cookie = `${name}=${value};expires=${d.toUTCString()};path=/`;
}
function getCookie(name) {
  const n = name + "=";
  const decoded = decodeURIComponent(document.cookie);
  const ca = decoded.split(';');
  for (let c of ca) {
    while (c.charAt(0) === ' ') c = c.substring(1);
    if (c.indexOf(n) === 0) return c.substring(n.length, c.length);
  }
  return "";
}

function loadFavourites() {
  const favContainer = document.getElementById('favouriteItems'); // updated ID
  if (!favContainer) return; // only run on favourite.html

  const favourites = JSON.parse(localStorage.getItem('favourites')) || [];
  if (favourites.length === 0) {
    favContainer.innerHTML = `<p class="text-muted text-center">No favourites added yet.</p>`;
    return;
  }

  favContainer.innerHTML = favourites.map(m => `
    <div class="col-md-4 mb-4">
      <div class="card h-100 shadow-sm">
        ${m.strMealThumb ? `<img src="${m.strMealThumb}" class="card-img-top" alt="${m.strMeal}">` : ''}
        <div class="card-body d-flex flex-column">
          <h5 class="card-title">${m.strMeal}</h5>
          <div class="mt-auto d-flex gap-2">
            <button class="btn btn-outline-danger btn-sm remove-fav" data-id="${m.idMeal}">
              <i class="bi bi-trash me-1"></i> Remove
            </button>
            <button class="btn btn-danger btn-sm favourite-btn" data-id="${m.idMeal}">
              <i class="bi bi-heart-fill text-white me-1"></i>Favourite
            </button>
          </div>
        </div>
      </div>
    </div>
  `).join('');
}

function initPrefBanner() {
  const pref = getCookie('spicePref');
  const banner = document.getElementById('prefBanner');
  const display = document.getElementById('prefDisplay');
  if (pref) display.textContent = pref;
  else if (banner) banner.style.display = 'block';

  document.getElementById('savePrefBtn')?.addEventListener('click', () => {
    const val = document.getElementById('spiceSelect').value;
    setCookie('spicePref', val, 365);
    display.textContent = val;
    if (banner) {
      const alert = bootstrap.Alert.getOrCreateInstance(banner);
      alert.close();
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  // Theme toggle
  const toggleBtn = document.getElementById("themeToggle");
  const htmlEl = document.documentElement;
  const savedTheme = localStorage.getItem("theme") || "light";
  htmlEl.setAttribute("data-bs-theme", savedTheme);

  function updateBtnText(theme) {
    if (!toggleBtn) return;
    if (theme === "dark") {
      toggleBtn.innerHTML = `<i class="bi bi-brightness-high-fill me-1"></i> Light Mode`;
      toggleBtn.classList.remove("btn-outline-light");
      toggleBtn.classList.add("btn-outline-warning");
    } else {
      toggleBtn.innerHTML = `<i class="bi bi-moon-stars-fill me-1"></i> Dark Mode`;
      toggleBtn.classList.remove("btn-outline-warning");
      toggleBtn.classList.add("btn-outline-light");
    }
  }

  if (toggleBtn) {
    updateBtnText(savedTheme);
    toggleBtn.addEventListener("click", () => {
      const current = htmlEl.getAttribute("data-bs-theme") || "light";
      const newTheme = current === "light" ? "dark" : "light";
      htmlEl.setAttribute("data-bs-theme", newTheme);
      localStorage.setItem("theme", newTheme);
      updateBtnText(newTheme);
    });
  }

  // Other initializations
  initPrefBanner();
  loadFavourites();
  loadMeals();
});


// ---- Local Storage: Favourites ----
function getFavourites() {
  return JSON.parse(localStorage.getItem('favourites') || '[]');
}
function saveFavourites(list) {
  localStorage.setItem('favourites', JSON.stringify(list));
}
function addOrRemoveFavourite(meal) {
  let favs = getFavourites();
  const index = favs.findIndex(f => f.idMeal === meal.idMeal);
  if (index === -1) {
    favs.push(meal);
    showToast(`${meal.strMeal} added to Favourites!`);
  } else {
    favs.splice(index, 1);
    showToast(`${meal.strMeal} removed from Favourites!`, 'danger');
  }
  saveFavourites(favs);
  if (typeof renderMeals === 'function') renderMeals(meals); // update hearts
  if (document.getElementById('favouriteItems')) loadFavourites(); // update favourites page
}

// ---- Toast ----
const toastEl = document.getElementById('favToast');
let favToast = null;
if (toastEl) favToast = new bootstrap.Toast(toastEl);
function showToast(msg, type = 'success') {
  if (!toastEl || !favToast) return;
  document.getElementById('favToastBody').textContent = msg;
  toastEl.classList.remove('text-bg-success', 'text-bg-danger');
  toastEl.classList.add(type === 'success' ? 'text-bg-success' : 'text-bg-danger');
  favToast.show();
}

// ---- Meals ----
let meals = [];
const listEl = document.getElementById('list');
const searchInput = document.getElementById('searchInput');

async function loadMeals() {
  if (!listEl) return;
  listEl.innerHTML = '<div class="text-center text-muted py-4">Loading Malaysian dishes…</div>';

  try {
    const res = await fetch('https://www.themealdb.com/api/json/v1/1/filter.php?a=Malaysian');
    const data = await res.json();
    meals = data.meals || [];
    renderMeals(meals);
  } catch (err) {
    listEl.innerHTML = '<div class="text-danger">Failed to load meals. Check your connection.</div>';
    console.error(err);
  }
}

function renderMeals(mealsToRender) {
  if (!listEl) return;
  const favs = getFavourites();
  listEl.innerHTML = mealsToRender.map(m => {
    const isFav = favs.some(f => f.idMeal === m.idMeal);
    return `
      <div class="col-md-4">
        <div class="card h-100 shadow-sm">
          <img src="${m.strMealThumb}" class="card-img-top" alt="${m.strMeal}">
          <div class="card-body d-flex flex-column">
            <h5 class="card-title">${m.strMeal}</h5>
            <div class="mt-auto d-flex gap-2">
              <button class="btn btn-outline-danger btn-sm details-btn" data-id="${m.idMeal}">
                <i class="bi bi-info-circle me-1"></i>Details
              </button>
              <button class="btn btn-danger btn-sm favourite-btn" data-id="${m.idMeal}">
                <i class="bi ${isFav ? 'bi-heart-fill text-white' : 'bi-heart'} me-1"></i>Favourite
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

// ---- Event Delegation ----
if (listEl) {
  listEl.addEventListener('click', async e => {
    const detailsBtn = e.target.closest('.details-btn');
    if (detailsBtn) {
      const id = detailsBtn.getAttribute('data-id');
      try {
        const res = await fetch(`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${id}`);
        const meal = (await res.json()).meals[0];
        if (!meal) return;

        document.getElementById('mealTitle').textContent = meal.strMeal;
        document.getElementById('mealThumb').src = meal.strMealThumb;
        document.getElementById('mealInstructions').textContent = meal.strInstructions || 'No instructions available.';

        const ingredientsEl = document.getElementById('mealIngredients');
        ingredientsEl.innerHTML = '';
        for (let i = 1; i <= 20; i++) {
          const ing = meal[`strIngredient${i}`];
          const measure = meal[`strMeasure${i}`];
          if (ing && ing.trim() !== '') {
            const li = document.createElement('li');
            li.textContent = measure ? `${measure} ${ing}` : ing;
            ingredientsEl.appendChild(li);
          }
        }

        const vidBtn = document.getElementById('mealVideo');
        if (meal.strYoutube) {
          vidBtn.href = meal.strYoutube;
          vidBtn.style.display = 'inline-block';
        } else {
          vidBtn.style.display = 'none';
        }

        new bootstrap.Modal(document.getElementById('mealModal')).show();
      } catch (err) {
        console.error('Failed to fetch meal details:', err);
      }
    }

    const favBtn = e.target.closest('.favourite-btn');
    if (favBtn) {
      const id = favBtn.getAttribute('data-id');
      const meal = meals.find(m => m.idMeal === id);
      if (meal) addOrRemoveFavourite(meal);
    }
  });
}

// ---- Search ----
searchInput?.addEventListener('input', e => {
  const q = e.target.value.toLowerCase();
  renderMeals(meals.filter(m => m.strMeal.toLowerCase().includes(q)));
});

// ---- Initialize ----
// document.addEventListener('DOMContentLoaded', loadMeals);
// document.addEventListener('DOMContentLoaded', loadFavourites);
