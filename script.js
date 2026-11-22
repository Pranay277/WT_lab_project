/* ============================================
   Recipe Finder — Vanilla JavaScript (ES6+)
   Modules: State, API, UI, Event Handlers, Init
   ============================================ */

// ===== State =====
const State = {
  recipes: [],
  favorites: JSON.parse(localStorage.getItem('recipeFinderFavorites')) || [],
  currentQuery: '',

  saveFavorites() {
    localStorage.setItem('recipeFinderFavorites', JSON.stringify(this.favorites));
  },

  isFavorite(id) {
    return this.favorites.some(r => r.idMeal === id);
  },

  toggleFavorite(recipe) {
    const idx = this.favorites.findIndex(r => r.idMeal === recipe.idMeal);
    if (idx !== -1) {
      this.favorites.splice(idx, 1);
    } else {
      this.favorites.push(recipe);
    }
    this.saveFavorites();
  },

  getFavorite(id) {
    return this.favorites.find(r => r.idMeal === id);
  }
};

// ===== API =====
const API = {
  BASE: 'https://www.themealdb.com/api/json/v1/1',

  async search(query) {
    if (!query.trim()) return [];
    const url = `${this.BASE}/search.php?s=${encodeURIComponent(query.trim())}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    return data.meals || [];
  }
};

// ===== UI =====
const UI = {
  elements: {},

  cacheElements() {
    this.elements = {
      form: document.getElementById('search-form'),
      input: document.getElementById('search-input'),
      spinner: document.getElementById('spinner'),
      resultsContainer: document.getElementById('results-container'),
      resultsHeading: document.getElementById('results-heading'),
      noResults: document.getElementById('no-results'),
      errorMsg: document.getElementById('error-message'),
      favoritesContainer: document.getElementById('favorites-container'),
      favoritesEmpty: document.getElementById('favorites-empty'),
      modalOverlay: document.getElementById('modal-overlay'),
      modalBody: document.getElementById('modal-body'),
      modalClose: document.getElementById('modal-close'),
    };
  },

  showSpinner() {
    this.elements.spinner.classList.remove('hidden');
    this.elements.resultsContainer.innerHTML = '';
    this.elements.noResults.classList.add('hidden');
    this.elements.errorMsg.classList.add('hidden');
  },

  hideSpinner() {
    this.elements.spinner.classList.add('hidden');
  },

  showError() {
    this.hideSpinner();
    this.elements.resultsContainer.innerHTML = '';
    this.elements.noResults.classList.add('hidden');
    this.elements.errorMsg.classList.remove('hidden');
  },

  showNoResults(query) {
    this.hideSpinner();
    this.elements.resultsContainer.innerHTML = '';
    this.elements.errorMsg.classList.add('hidden');
    this.elements.noResults.classList.remove('hidden');
    this.elements.noResults.textContent = `No recipes found for "${query}". Try a different search term!`;
  },

  renderRecipes(recipes, query) {
    this.hideSpinner();
    this.elements.errorMsg.classList.add('hidden');
    this.elements.noResults.classList.add('hidden');

    if (!recipes || recipes.length === 0) {
      this.showNoResults(query);
      return;
    }

    this.elements.resultsHeading.textContent = `Results for "${query}" (${recipes.length})`;
    this.elements.resultsContainer.innerHTML = recipes.map(recipe =>
      this.createCard(recipe)
    ).join('');
  },

  createCard(recipe) {
    const saved = State.isFavorite(recipe.idMeal);
    return `
      <article class="recipe-card" data-id="${recipe.idMeal}">
        <img
          src="${recipe.strMealThumb}/preview"
          alt="${recipe.strMeal}"
          loading="lazy"
        >
        <div class="recipe-card-body">
          <h3>${recipe.strMeal}</h3>
          <p class="recipe-area">${recipe.strArea || ''}</p>
          <div class="recipe-card-actions">
            <button class="btn-view" data-id="${recipe.idMeal}">View Recipe</button>
            <button class="btn-fav ${saved ? 'saved' : ''}" data-id="${recipe.idMeal}" aria-label="${saved ? 'Remove from' : 'Add to'} favorites">
              ${saved ? '&#10084;' : '&#9825;'}
            </button>
          </div>
        </div>
      </article>
    `;
  },

  renderFavorites() {
    const { favoritesContainer, favoritesEmpty } = this.elements;
    const favs = State.favorites;

    if (favs.length === 0) {
      favoritesContainer.innerHTML = '';
      favoritesEmpty.classList.remove('hidden');
      return;
    }

    favoritesEmpty.classList.add('hidden');
    favoritesContainer.innerHTML = favs.map(recipe => `
      <div class="favorite-card" data-id="${recipe.idMeal}">
        <img
          src="${recipe.strMealThumb}/preview"
          alt="${recipe.strMeal}"
          loading="lazy"
        >
        <div class="favorite-card-info">
          <h4>${recipe.strMeal}</h4>
          <button class="favorite-remove" data-id="${recipe.idMeal}">Remove</button>
        </div>
      </div>
    `).join('');
  },

  renderModal(recipe) {
    const ingredients = [];
    for (let i = 1; i <= 20; i++) {
      const name = recipe[`strIngredient${i}`];
      const measure = recipe[`strMeasure${i}`];
      if (name && name.trim()) {
        ingredients.push(`${measure ? measure.trim() : ''} ${name.trim()}`.trim());
      }
    }

    const saved = State.isFavorite(recipe.idMeal);
    const instructions = recipe.strInstructions
      ? recipe.strInstructions.replace(/\r?\n/g, '\n')
      : 'No instructions available.';

    this.elements.modalBody.innerHTML = `
      <img
        src="${recipe.strMealThumb}"
        alt="${recipe.strMeal}"
      >
      <div class="modal-info">
        <h2>${recipe.strMeal}</h2>
        <p class="modal-meta">${recipe.strArea ? recipe.strArea : ''}${recipe.strCategory ? ' &middot; ' + recipe.strCategory : ''}</p>

        <h3>Ingredients</h3>
        <ul class="ingredients-list">
          ${ingredients.map(ing => `<li>${ing}</li>`).join('')}
        </ul>

        <h3>Instructions</h3>
        <div class="instructions">${instructions}</div>

        <button class="btn-fav-modal ${saved ? 'saved' : ''}" data-id="${recipe.idMeal}">
          ${saved ? '&#10084; Saved to Favorites' : '&#9825; Add to Favorites'}
        </button>
      </div>
    `;

    this.elements.modalOverlay.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  },

  closeModal() {
    this.elements.modalOverlay.classList.add('hidden');
    document.body.style.overflow = '';
  },

  updateCardFavState(id) {
    const saved = State.isFavorite(id);
    const card = document.querySelector(`.recipe-card[data-id="${id}"]`);
    if (card) {
      const btn = card.querySelector('.btn-fav');
      if (btn) {
        btn.classList.toggle('saved', saved);
        btn.innerHTML = saved ? '&#10084;' : '&#9825;';
        btn.setAttribute('aria-label', saved ? 'Remove from favorites' : 'Add to favorites');
      }
    }
  }
};

// ===== Event Handlers =====
const Events = {
  async handleSearch(e) {
    e.preventDefault();
    const query = UI.elements.input.value.trim();
    if (!query) return;

    State.currentQuery = query;
    UI.showSpinner();

    try {
      const recipes = await API.search(query);
      State.recipes = recipes;
      UI.renderRecipes(recipes, query);
    } catch (err) {
      console.error('Search failed:', err);
      UI.showError();
    }
  },

  handleViewRecipe(id) {
    const recipe = State.recipes.find(r => r.idMeal === id) || State.getFavorite(id);
    if (recipe) {
      UI.renderModal(recipe);
    }
  },

  handleFavoriteToggle(id) {
    const recipe = State.recipes.find(r => r.idMeal === id) || State.getFavorite(id);
    if (!recipe) return;

    State.toggleFavorite(recipe);
    UI.renderFavorites();
    UI.updateCardFavState(id);

    const modalBtn = document.querySelector('.btn-fav-modal');
    if (modalBtn && modalBtn.dataset.id === id) {
      const saved = State.isFavorite(id);
      modalBtn.classList.toggle('saved', saved);
      modalBtn.innerHTML = saved ? '&#10084; Saved to Favorites' : '&#9825; Add to Favorites';
    }
  },

  handleFavoriteRemove(id) {
    const idx = State.favorites.findIndex(r => r.idMeal === id);
    if (idx !== -1) {
      State.favorites.splice(idx, 1);
      State.saveFavorites();
      UI.renderFavorites();
      UI.updateCardFavState(id);

      const modalBtn = document.querySelector('.btn-fav-modal');
      if (modalBtn && modalBtn.dataset.id === id) {
        modalBtn.classList.remove('saved');
        modalBtn.innerHTML = '&#9825; Add to Favorites';
      }
    }
  },

  handleOutsideModalClick(e) {
    if (e.target === UI.elements.modalOverlay) {
      UI.closeModal();
    }
  },

  handleGlobalKeydown(e) {
    if (e.key === 'Escape' && !UI.elements.modalOverlay.classList.contains('hidden')) {
      UI.closeModal();
    }
  },

  handleResultsClick(e) {
    const btnView = e.target.closest('.btn-view');
    const btnFav = e.target.closest('.btn-fav');

    if (btnView) {
      this.handleViewRecipe(btnView.dataset.id);
    } else if (btnFav) {
      this.handleFavoriteToggle(btnFav.dataset.id);
    }
  },

  handleFavoritesClick(e) {
    const removeBtn = e.target.closest('.favorite-remove');
    const favCard = e.target.closest('.favorite-card');

    if (removeBtn) {
      e.stopPropagation();
      this.handleFavoriteRemove(removeBtn.dataset.id);
    } else if (favCard) {
      this.handleViewRecipe(favCard.dataset.id);
    }
  }
};

// ===== Init =====
function init() {
  UI.cacheElements();

  UI.renderFavorites();

  UI.elements.form.addEventListener('submit', (e) => Events.handleSearch(e));
  UI.elements.resultsContainer.addEventListener('click', (e) => Events.handleResultsClick(e));
  UI.elements.favoritesContainer.addEventListener('click', (e) => Events.handleFavoritesClick(e));
  UI.elements.modalClose.addEventListener('click', () => UI.closeModal());
  UI.elements.modalOverlay.addEventListener('click', (e) => Events.handleOutsideModalClick(e));
  document.addEventListener('keydown', (e) => Events.handleGlobalKeydown(e));
}

document.addEventListener('DOMContentLoaded', init);
