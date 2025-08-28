// ====== Elements ======
const writeReviewBtn = document.getElementById('writeReviewBtn');
const reviewForm = document.getElementById('reviewForm');
const cancelReview = document.getElementById('cancelReview');
const reviewSubmissionForm = document.getElementById('reviewSubmissionForm');
const reviewsList = document.getElementById('reviewsList');
const noReviewsMsg = document.getElementById('noReviewsMsg');
const totalReviewsEl = document.getElementById('totalReviews');
const avgRatingEl = document.getElementById('avgRating');
const avgStarsEl = document.getElementById('avgStars');
const foodSelect = document.getElementById('foodItem');

// ====== Show/Hide Review Form ======
writeReviewBtn.addEventListener('click', () => {
    reviewForm.style.display = 'block';
    reviewForm.scrollIntoView({ behavior: 'smooth' });
});

cancelReview.addEventListener('click', () => {
    reviewForm.style.display = 'none';
    reviewSubmissionForm.reset();
    removeOtherFoodInput();
    clearStars();
});

// ====== Star Rating ======
const ratingLabels = document.querySelectorAll('.rating-label');

ratingLabels.forEach(label => {
    label.addEventListener('click', () => {
        const ratingValue = label.htmlFor.replace('star', '');
        ratingLabels.forEach(l => l.classList.remove('active'));
        for (let i = 0; i < ratingValue; i++) {
            document.querySelector(`#star${i + 1} + label`).classList.add('active');
        }
    });
});

function clearStars() {
    ratingLabels.forEach(l => l.classList.remove('active'));
    document.querySelectorAll('.rating-input').forEach(i => i.checked = false);
}

// ====== "Other" Food Option ======
foodSelect.addEventListener('change', () => {
    if (foodSelect.value === 'Other') {
        if (!document.getElementById('otherFoodDiv')) {
            const div = document.createElement('div');
            div.className = 'mb-3';
            div.id = 'otherFoodDiv';
            div.innerHTML = `
        <label class="form-label">Please specify</label>
        <input type="text" class="form-control" id="otherFoodInput" placeholder="Enter food name" required>
      `;
            foodSelect.parentElement.appendChild(div);
        }
    } else {
        removeOtherFoodInput();
    }
});

function removeOtherFoodInput() {
    const otherDiv = document.getElementById('otherFoodDiv');
    if (otherDiv) otherDiv.remove();
}

// ====== Reviews Handling ======
let reviews = JSON.parse(localStorage.getItem('reviews')) || [];

// Render all reviews
function renderReviews() {
    reviewsList.innerHTML = '';

    if (reviews.length === 0) {
        noReviewsMsg.style.display = 'block';
    } else {
        noReviewsMsg.style.display = 'none';
        reviews.forEach(r => {
            const card = document.createElement('div');
            card.className = 'col-md-6';
            card.innerHTML = `
        <div class="card p-3 shadow-sm review-card">
          <div class="d-flex align-items-center mb-2">
            <div class="user-avatar me-2">${r.userInitial}</div>
            <div>
              <h6 class="mb-0">${r.title}</h6>
              <small class="text-muted">${r.food} ${r.location ? '• ' + r.location : ''}</small>
            </div>
          </div>
          <div class="mb-2">
            ${'★'.repeat(r.rating)}${'☆'.repeat(5 - r.rating)}
          </div>
          <p>${r.text}</p>
        </div>
      `;
            reviewsList.appendChild(card);
        });
    }

    // Update stats
    totalReviewsEl.textContent = reviews.length;
    const avg = reviews.length ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1) : 0;
    avgRatingEl.textContent = avg;
    avgStarsEl.innerHTML = '★'.repeat(Math.round(avg)) + '☆'.repeat(5 - Math.round(avg));
}

// ====== Submit Review ======
reviewSubmissionForm.addEventListener('submit', (e) => {
    e.preventDefault();

    let foodName = foodSelect.value;
    if (foodName === 'Other') {
        const otherInput = document.getElementById('otherFoodInput');
        if (!otherInput.value.trim()) {
            alert('Please enter the food name');
            return;
        }
        foodName = otherInput.value.trim();
    }

    const rating = parseInt(document.querySelector('input[name="rating"]:checked')?.value);
    if (!rating) {
        alert('Please select a rating');
        return;
    }

    const title = document.getElementById('reviewTitle').value.trim();
    const text = document.getElementById('reviewText').value.trim();
    const location = document.getElementById('reviewLocation').value.trim();

    const userInitial = title.charAt(0).toUpperCase();

    const review = { food: foodName, rating, title, text, location, userInitial };
    reviews.push(review);
    localStorage.setItem('reviews', JSON.stringify(reviews));

    renderReviews();

    reviewSubmissionForm.reset();
    removeOtherFoodInput();
    clearStars();
    reviewForm.style.display = 'none';
});

// ====== Initial Render ======
renderReviews();
