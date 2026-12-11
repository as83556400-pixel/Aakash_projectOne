const API_URL = "http://localhost:3000/api/recipes";
let favourites = [];

async function loadRecipes(url = API_URL, difficulty = "All") {

    const container = document.getElementById("recipeContainer");
    const loading = document.getElementById("loadingMessage");
    const errorMessage = document.getElementById("errorMessage");

    loading.classList.remove("d-none");
    errorMessage.classList.add("d-none");

    try {

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Failed to load recipes");
        }

        const data = await response.json();
        let recipes = data.recipes;

if (difficulty !== "All") {
    recipes = recipes.filter(recipe => 
        recipe.difficulty === difficulty
    );
}


        container.innerHTML = recipes.map(recipe => ` 
            <div class="col-12 col-md-6 col-lg-4">

                <div class="card h-100 shadow-sm">

                    <img src="${recipe.image}"
                         class="card-img-top"
                         alt="${recipe.name}">

                    <div class="card-body">

                        <h5>${recipe.name}</h5>

                        <p>Cuisine: ${recipe.cuisine}</p>

                        <p>Rating: ⭐ ${recipe.rating}</p>

                        <p>Difficulty: ${recipe.difficulty}</p>

                        <p>Time: ${recipe.prepTimeMinutes + recipe.cookTimeMinutes} Minutes</p>

                        <button class="btn btn-primary"
    onclick="viewRecipe(${recipe.id})">
    View Recipe
</button>

                       <button class="btn btn-outline-danger"
    onclick="addFavourite(${recipe.id})">
    Favourite
</button>


                    </div>

                </div>

            </div>
        `).join("");

    } catch (error) {

        console.error(error);
        errorMessage.classList.remove("d-none");

    } finally {

        loading.classList.add("d-none");

    }

}

loadRecipes();
const searchForm = document.getElementById("searchForm");

searchForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const query = document.getElementById("searchInput").value;

    const searchURL = `${API_URL}/search?q=${encodeURIComponent(query)}`;

    loadRecipes(searchURL);

});

document.getElementById("allBtn").addEventListener("click", function() {
    loadRecipes();
});

document.getElementById("easyBtn").addEventListener("click", function() {
    loadRecipes(API_URL, "Easy");
});

document.getElementById("mediumBtn").addEventListener("click", function() {
    loadRecipes(API_URL, "Medium");
});

async function viewRecipe(id) {

    try {

        const response = await fetch(`${API_URL}/${id}`);

        if (!response.ok) {
            throw new Error("Unable to load recipe");
        }

        const recipe = await response.json();

        const details = document.getElementById("recipeDetails");

        const content = document.getElementById("recipeDetailsContent");

        content.innerHTML = `
            <div class="card p-4 shadow-sm">

                <h3>${recipe.name}</h3>

                <img src="${recipe.image}"
                     width="250"
                     class="rounded mb-3">

                <p>Cuisine: ${recipe.cuisine}</p>

                <p>Rating: ${recipe.rating}</p>

                <h4>Ingredients</h4>

                <ul>
                    ${recipe.ingredients.map(item =>
                        `<li>${item}</li>`
                    ).join("")}
                </ul>

                <h4>Cooking Instructions</h4>

                <ol>
                    ${recipe.instructions.map(step =>
                        `<li>${step}</li>`
                    ).join("")}
                </ol>

            </div>
        `;

        details.classList.remove("d-none");

        details.scrollIntoView({ behavior: "smooth" });

    } catch (error) {

        console.error(error);
        alert("Unable to load recipe details");

    }

}

async function addFavourite(id) {

    try {

        const response = await fetch(`${API_URL}/${id}`);

        if (!response.ok) {
            throw new Error("Unable to add favourite");
        }

        const recipe = await response.json();

        if (favourites.some(item => item.id === id)) {
            alert("Recipe already added!");
            return;
        }

        favourites.push(recipe);

        displayFavourites();

        const savedMessage = document.getElementById("savedMessage");

        savedMessage.classList.remove("d-none");

        setTimeout(() => {
            savedMessage.classList.add("d-none");
        }, 2000);

    } catch (error) {

        console.error(error);
        alert("Unable to add favourite");

    }

}function displayFavourites() {

    const container = document.getElementById("favouritesContainer");

    document.getElementById("favouriteCount").textContent =
        favourites.length;

    if (favourites.length === 0) {

        container.innerHTML = "<p>No favourites added yet.</p>";

        document.getElementById("averageRating").textContent =
            "Average Rating: N/A";

        return;
    }

    container.innerHTML = favourites.map(recipe => `
        <div class="card p-3 mb-3">

            <img src="${recipe.image}" width="120"
                class="rounded mb-2">

            <h5>${recipe.name}</h5>

            <p>Rating: ${recipe.rating}</p>

            <button class="btn btn-danger"
                onclick="removeFavourite(${recipe.id})">
                Remove
            </button>

        </div>
    `).join("");

    let totalRating = 0;

    for (let recipe of favourites) {
        totalRating += recipe.rating;
    }

    const average = totalRating / favourites.length;

    document.getElementById("averageRating").textContent =
        "Average Rating: " + average.toFixed(2);

}

function removeFavourite(id) {

    favourites = favourites.filter(recipe => recipe.id !== id);

    displayFavourites();

}

const darkModeBtn = document.getElementById("darkModeBtn");

darkModeBtn.addEventListener("click", function() {

    document.body.classList.toggle("dark");

});

const suggestForm = document.getElementById("suggestForm");

suggestForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const newRecipe = {
        name: document.getElementById("recipeName").value,
        cuisine: document.getElementById("cuisine").value,
        ingredients: document.getElementById("ingredients").value.split(","),
        instructions: document.getElementById("instructions").value.split("\n")
    };

    try {

        const response = await fetch("https://dummyjson.com/recipes/add", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(newRecipe)

        });

        if (!response.ok) {
            throw new Error("Unable to add recipe");
        }

        const data = await response.json();

        console.log(data);
        console.log(response.status);

        alert("Recipe added successfully!");

        suggestForm.reset();

    } catch (error) {

        console.error(error);
        alert("Unable to add recipe");

    }

});


const editBtn = document.getElementById("editBtn");

editBtn.addEventListener("click", async function() {

    const updatedRecipe = {
        name: document.getElementById("recipeName").value,
        cuisine: document.getElementById("cuisine").value
    };

    try {

        const response = await fetch(
            "https://dummyjson.com/recipes/1", {

            method: "PATCH",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(updatedRecipe)

        });

        if (!response.ok) {
            throw new Error("Unable to update recipe");
        }

        const data = await response.json();

        console.log(data);
        console.log(response.status);

        alert("Recipe updated successfully!");

    } catch (error) {

        console.error(error);
        alert("Unable to update recipe");

    }

});
const deleteBtn = document.getElementById("deleteBtn");

deleteBtn.addEventListener("click", async function() {

    const confirmed = confirm("Do you want to delete this recipe?");

    if (!confirmed) {
        return;
    }

    try {

        const response = await fetch(
            "https://dummyjson.com/recipes/1", {

            method: "DELETE"

        });

        if (!response.ok) {
            throw new Error("Unable to delete recipe");
        }

        const data = await response.json();

        console.log(data);
        console.log(response.status);

        alert("Recipe deleted successfully!");

    } catch (error) {

        console.error(error);
        alert("Unable to delete recipe");

    }

});
