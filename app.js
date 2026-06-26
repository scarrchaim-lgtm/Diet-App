const starterFoods = [
  {name:"Chicken breast cooked", cal:165, protein:31, carbs:0, fat:3.6},
  {name:"Salmon cooked", cal:206, protein:22, carbs:0, fat:12},
  {name:"Tuna canned in water", cal:116, protein:26, carbs:0, fat:1},
  {name:"Hard boiled egg", cal:155, protein:13, carbs:1.1, fat:11},
  {name:"Egg white", cal:52, protein:11, carbs:0.7, fat:0.2},
  {name:"White rice cooked", cal:130, protein:2.7, carbs:28, fat:0.3},
  {name:"Buckwheat cooked", cal:92, protein:3.4, carbs:20, fat:0.6},
  {name:"Potato baked", cal:93, protein:2.5, carbs:21, fat:0.1},
  {name:"Sweet potato baked", cal:90, protein:2, carbs:21, fat:0.2},
  {name:"Bread", cal:230, protein:8.5, carbs:45, fat:2.5},
  {name:"Oats", cal:389, protein:16.9, carbs:66, fat:6.9},
  {name:"Greek yogurt plain", cal:64, protein:5.3, carbs:4, fat:3},
  {name:"Milk", cal:60, protein:3.3, carbs:4.8, fat:3.2},
  {name:"Banana", cal:89, protein:1.1, carbs:23, fat:0.3},
  {name:"Apple", cal:52, protein:0.3, carbs:14, fat:0.2},
  {name:"Watermelon", cal:30, protein:0.6, carbs:7.6, fat:0.2},
  {name:"Tomato", cal:18, protein:0.9, carbs:3.9, fat:0.2},
  {name:"Cucumber", cal:15, protein:0.7, carbs:3.6, fat:0.1},
  {name:"Red pepper", cal:31, protein:1, carbs:6, fat:0.3},
  {name:"Carrot", cal:41, protein:0.9, carbs:10, fat:0.2},
  {name:"Onion", cal:40, protein:1.1, carbs:9.3, fat:0.1},
  {name:"Lettuce", cal:15, protein:1.4, carbs:2.9, fat:0.2},
  {name:"Olive oil", cal:884, protein:0, carbs:0, fat:100},
  {name:"Tahini", cal:670, protein:25, carbs:21, fat:58},
  {name:"Peanut butter", cal:598, protein:28.7, carbs:20, fat:50},
  {name:"Almonds", cal:579, protein:21, carbs:22, fat:50},
  {name:"Walnuts", cal:654, protein:15, carbs:14, fat:65}
];

let foodsDB = JSON.parse(localStorage.getItem("foodsDB") || "null") || starterFoods;
let eaten = JSON.parse(localStorage.getItem("eatenToday") || "[]");
let goal = Number(localStorage.getItem("dailyGoal") || 0);

function round(n) {
  return Math.round((Number(n) || 0) * 10) / 10;
}

function save() {
  localStorage.setItem("foodsDB", JSON.stringify(foodsDB));
  localStorage.setItem("eatenToday", JSON.stringify(eaten));
  localStorage.setItem("dailyGoal", goal);
}

function saveGoal() {
  const value = Number(document.getElementById("goalInput").value);

  if (!value || value <= 0) {
    alert("Enter a real daily calorie goal.");
    return;
  }

  goal = value;
  save();
  updateUI();
}

function resetDay() {
  eaten = [];
  save();
  updateUI();
}

function addCustomFood() {
  const food = {
    name: document.getElementById("customName").value.trim(),
    cal: Number(document.getElementById("customCal").value),
    protein: Number(document.getElementById("customProtein").value) || 0,
    carbs: Number(document.getElementById("customCarbs").value) || 0,
    fat: Number(document.getElementById("customFat").value) || 0
  };

  if (!food.name || !food.cal) {
    alert("Food name and calories are required.");
    return;
  }

  foodsDB.push(food);
  save();

  document.getElementById("customName").value = "";
  document.getElementById("customCal").value = "";
  document.getElementById("customProtein").value = "";
  document.getElementById("customCarbs").value = "";
  document.getElementById("customFat").value = "";

  searchFoods();
  alert("Custom food saved.");
}

function searchFoods() {
  const query = document.getElementById("searchInput").value.trim().toLowerCase();
  const results = document.getElementById("results");

  const matches = foodsDB
    .filter(food => food.name.toLowerCase().includes(query))
    .slice(0, 25);

  if (matches.length === 0) {
    results.innerHTML = `<p class="small">No foods found. Add it as a custom food.</p>`;
    return;
  }

  results.innerHTML = matches.map((food, index) => `
    <div class="result">
      <div class="food-title">${food.name}</div>
      <div class="small">
        ${round(food.cal)} kcal / 100g |
        Protein ${round(food.protein)}g |
        Carbs ${round(food.carbs)}g |
        Fat ${round(food.fat)}g
      </div>
      <div class="row">
        <input id="grams-${index}" type="number" placeholder="How many grams did you eat?" />
        <button onclick='addEaten(${JSON.stringify(food)}, ${index})'>Add Eaten</button>
      </div>
    </div>
  `).join("");
}

function addEaten(food, index) {
  const grams = Number(document.getElementById(`grams-${index}`).value);

  if (!grams || grams <= 0) {
    alert("Enter grams eaten.");
    return;
  }

  eaten.push({
    name: food.name,
    grams,
    cal: food.cal * grams / 100,
    protein: food.protein * grams / 100,
    carbs: food.carbs * grams / 100,
    fat: food.fat * grams / 100
  });

  save();
  updateUI();
}

function removeFood(index) {
  eaten.splice(index, 1);
  save();
  updateUI();
}

function updateUI() {
  document.getElementById("goalInput").value = goal || "";

  const totals = eaten.reduce((sum, food) => {
    sum.cal += food.cal;
    sum.protein += food.protein;
    sum.carbs += food.carbs;
    sum.fat += food.fat;
    return sum;
  }, {cal:0, protein:0, carbs:0, fat:0});

  const left = goal - totals.cal;

  document.getElementById("goalText").textContent = `${round(goal)} kcal`;
  document.getElementById("calText").textContent = `${round(totals.cal)} kcal`;
  document.getElementById("leftText").textContent = `${round(left)} kcal`;
  document.getElementById("leftText").className = left < 0 ? "bad" : "good";
  document.getElementById("proteinText").textContent = `${round(totals.protein)} g`;
  document.getElementById("carbsText").textContent = `${round(totals.carbs)} g`;
  document.getElementById("fatText").textContent = `${round(totals.fat)} g`;

  const foodList = document.getElementById("foodList");

  if (eaten.length === 0) {
    foodList.innerHTML = `<p class="small">Nothing added yet.</p>`;
  } else {
    foodList.innerHTML = eaten.map((food, index) => `
      <div class="food-item">
        <div class="food-title">${food.name}</div>
        <div class="small">
          ${round(food.grams)}g —
          ${round(food.cal)} kcal —
          Protein ${round(food.protein)}g —
          Carbs ${round(food.carbs)}g —
          Fat ${round(food.fat)}g
        </div>
        <button class="danger" onclick="removeFood(${index})">Remove</button>
      </div>
    `).join("");
  }
}

updateUI();
searchFoods();
