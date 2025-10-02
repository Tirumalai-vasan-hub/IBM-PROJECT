const API_SEARCH = "https://www.themealdb.com/api/json/v1/1/search.php?s=";
const API_RANDOM = "https://www.themealdb.com/api/json/v1/1/random.php";
const API_LOOKUP = "https://www.themealdb.com/api/json/v1/1/lookup.php?i=";

const form = document.getElementById("search-form");
const input = document.getElementById("search-input");
const results = document.getElementById("results");
const message = document.getElementById("message");
const randomBtn = document.getElementById("random-btn");

const modal = document.getElementById("modal");
const modalDetails = document.getElementById("modal-details");
const closeBtn = document.getElementById("close-btn");

// search
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const query = input.value.trim();
  if (!query) {
    showMessage("Please enter a keyword");
    return;
  }
  fetchMeals(API_SEARCH + query);
});

// random
randomBtn.addEventListener("click", () => {
  fetchMeals(API_RANDOM);
});

// fetch
async function fetchMeals(url) {
  results.innerHTML = "";
  showMessage("Loading...");
  try {
    const res = await fetch(url);
    const data = await res.json();
    if (!data.meals) {
      showMessage("No recipes found!");
      return;
    }
    showMessage("");
    renderMeals(data.meals);
  } catch (err) {
    console.error(err);
    showMessage("Error fetching recipes.");
  }
}

// render cards
function renderMeals(meals) {
  results.innerHTML = meals.map(meal => `
    <div class="card" data-id="${meal.idMeal}">
      <img src="${meal.strMealThumb}" alt="${meal.strMeal}">
      <h3>${meal.strMeal}</h3>
    </div>
  `).join("");
}

// show details
results.addEventListener("click", (e) => {
  const card = e.target.closest(".card");
  if (!card) return;
  const id = card.dataset.id;
  fetchDetails(id);
});

async function fetchDetails(id) {
  try {
    const res = await fetch(API_LOOKUP + id);
    const data = await res.json();
    const meal = data.meals[0];
    showModal(meal);
  } catch (err) {
    console.error(err);
  }
}

// modal
function showModal(meal) {
  modalDetails.innerHTML = `
    <h2>${meal.strMeal}</h2>
    <img src="${meal.strMealThumb}" alt="${meal.strMeal}">
    <p><strong>Category:</strong> ${meal.strCategory || "N/A"}</p>
    <p><strong>Area:</strong> ${meal.strArea || "N/A"}</p>
    <h3>Ingredients</h3>
    <ul>
      ${getIngredients(meal).map(i => `<li>${i}</li>`).join("")}
    </ul>
    <h3>Instructions</h3>
    <p>${meal.strInstructions}</p>
  `;
  modal.classList.remove("hidden");
}

function getIngredients(meal) {
  const list = [];
  for (let i = 1; i <= 20; i++) {
    const ing = meal[`strIngredient${i}`];
    const measure = meal[`strMeasure${i}`];
    if (ing && ing.trim()) {
      list.push(`${measure} ${ing}`);
    }
  }
  return list;
}

closeBtn.addEventListener("click", () => modal.classList.add("hidden"));
modal.addEventListener("click", (e) => {
  if (e.target === modal) modal.classList.add("hidden");
});

// message
function showMessage(text) {
  message.textContent = text;
}
