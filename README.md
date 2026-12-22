# Recipe Finder

A simple, responsive recipe search app built with vanilla HTML, CSS, and JavaScript. Search meals by name or ingredient using [TheMealDB API](https://www.themealdb.com/api.php), view full recipe details, and save favorites locally.

## Features
- Search recipes by dish name or ingredient
- View recipe details in a modal (image, ingredients, instructions)
- Save/remove favorite recipes (persisted in `localStorage`)
- Responsive card-based UI with loading and error states
- No build tools or dependencies required

## Tech Stack
- HTML5
- CSS3 (custom properties, responsive layout)
- JavaScript (ES6+, Fetch API, localStorage)
- [TheMealDB](https://www.themealdb.com/api.php) public API

## Project Structure
```text
.
├── index.html      # App markup
├── style.css       # Styles and responsive layout
├── script.js       # App logic (state, API, UI, events)
└── README.md
```

## Getting Started
1. Clone or download this repository.
2. Open `index.html` in a browser.

For a local dev server (optional):
```powershell
# Python
python -m http.server 8000

# Node (if installed)
npx serve .
```
Then visit `http://localhost:8000`.

## Usage
1. Enter a keyword (e.g., `chicken`, `pasta`, `curry`) and click **Search**.
2. Click **View Recipe** to see ingredients and instructions.
3. Click the heart button to add/remove a recipe from **Your Favorites**.
4. Favorites are saved in your browser and remain after refresh.

## Notes
- Requires an internet connection to fetch recipes and images from TheMealDB.
- Favorites are stored per browser via `localStorage`.

## Credits
- Recipe data and images: [TheMealDB](https://www.themealdb.com/)
