
// ==========================================
// WEATHER NOW - SMART WEATHER DASHBOARD
// Developed by Sourabh Yadav
// ==========================================

// SAMPLE WEATHER DATA

const weatherData = {
    kolhapur: {
        name: "Kolhapur",
        temp: 28,
        condition: "Partly Cloudy",
        icon: "🌤️",
        humidity: 65,
        wind: 12,
        aqi: 42,
        uv: 4
    },

    pune: {
        name: "Pune",
        temp: 26,
        condition: "Sunny",
        icon: "☀️",
        humidity: 48,
        wind: 10,
        aqi: 65,
        uv: 5
    },

    mumbai: {
        name: "Mumbai",
        temp: 32,
        condition: "Cloudy",
        icon: "☁️",
        humidity: 80,
        wind: 18,
        aqi: 78,
        uv: 6
    },

    delhi: {
        name: "Delhi",
        temp: 20,
        condition: "Hazy",
        icon: "🌫️",
        humidity: 55,
        wind: 8,
        aqi: 165,
        uv: 3
    },

    bangalore: {
        name: "Bangalore",
        temp: 24,
        condition: "Rainy",
        icon: "🌧️",
        humidity: 85,
        wind: 15,
        aqi: 48,
        uv: 2
    },

    mysuru: {
        name: "Mysuru",
        temp: 25,
        condition: "Partly Cloudy",
        icon: "🌤️",
        humidity: 60,
        wind: 11,
        aqi: 45,
        uv: 4
    }
};


// ==========================================
// GLOBAL VARIABLES
// ==========================================

const $ = id => document.getElementById(id);

let currentCity = "kolhapur";

let unit = localStorage.getItem("weatherUnit") || "C";

let recentCities = JSON.parse(
    localStorage.getItem("recentCities") || "[]"
);

let favourites = JSON.parse(
    localStorage.getItem("favouriteCities") || "[]"
);


// ==========================================
// TEMPERATURE CONVERSION
// ==========================================

function convertTemp(temp) {

    return unit === "F"
        ? Math.round(temp * 9 / 5 + 32)
        : Math.round(temp);
}

function formatTemp(temp) {

    return `${convertTemp(temp)}°${unit}`;
}


// ==========================================
// CURRENT DATE AND TIME
// ==========================================

function updateClock() {

    $("dateTime").textContent =
        new Date().toLocaleString("en-IN", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            timeZone: "Asia/Kolkata"
        }) + " IST";
}


// ==========================================
// ACTUAL HOURLY TIMINGS
// ==========================================

function getHourlyTimes() {

    const now = new Date();

    return Array.from({ length: 6 }, (_, i) => {

        const time = new Date(
            now.getTime() + i * 60 * 60 * 1000
        );

        return time.toLocaleTimeString("en-IN", {
            hour: "numeric",
            hour12: true,
            timeZone: "Asia/Kolkata"
        }).toUpperCase();

    });
}


// ==========================================
// DISPLAY CURRENT WEATHER
// ==========================================

function renderWeather() {

    const data = weatherData[currentCity];

    $("cityName").textContent =
        `${data.name}, India`;

    $("temperature").textContent =
        formatTemp(data.temp);

    $("condition").textContent =
        data.condition;

    $("weatherIcon").textContent =
        data.icon;

    $("feelsLike").textContent =
        formatTemp(data.temp + 2);

    $("humidity").textContent =
        `${data.humidity}%`;

    $("wind").textContent =
        `${data.wind} km/h`;

    $("highLow").textContent =
        `High: ${formatTemp(data.temp + 3)} | Low: ${formatTemp(data.temp - 5)}`;

    $("unitBtn").textContent =
        unit === "C" ? "°C → °F" : "°F → °C";

    renderHourly();
    renderWeekly();
    renderHighlights();
    renderRecommendations();
    renderSavedCities();
    drawChart();
}


// ==========================================
// HOURLY FORECAST
// ==========================================

function getHourlyTemperatures() {

    const temp = weatherData[currentCity].temp;

    return [
        temp,
        temp + 1,
        temp + 3,
        temp + 2,
        temp,
        temp - 2
    ];
}

function renderHourly() {

    const times = getHourlyTimes();

    const temperatures = getHourlyTemperatures();

    const data = weatherData[currentCity];

    $("hourlyForecast").innerHTML = times.map(
        (time, i) => `

        <article class="forecast-card">

            <h3>${time}</h3>

            <span>${data.icon}</span>

            <h3>${formatTemp(temperatures[i])}</h3>

            <p>${data.condition}</p>

        </article>

    `).join("");
}


// ==========================================
// SEVEN DAY FORECAST
// ==========================================

function renderWeekly() {

    const icons = [
        "☀️", "🌤️", "🌧️", "☁️",
        "☀️", "🌤️", "☀️"
    ];

    const conditions = [
        "Sunny",
        "Partly Cloudy",
        "Rainy",
        "Cloudy",
        "Sunny",
        "Partly Cloudy",
        "Sunny"
    ];

    const offsets = [1, 0, -3, -2, 2, 0, 1];

    const temp = weatherData[currentCity].temp;

    $("weeklyForecast").innerHTML = offsets.map(
        (offset, i) => {

        const date = new Date(
            Date.now() + (i + 1) * 86400000
        );

        const day = date.toLocaleDateString("en-IN", {
            weekday: "short",
            timeZone: "Asia/Kolkata"
        });

        const formattedDate = date.toLocaleDateString(
            "en-IN", {
                day: "numeric",
                month: "short",
                timeZone: "Asia/Kolkata"
            }
        );

        return `

            <article class="forecast-card">

                <h3>${day}</h3>

                <p>${formattedDate}</p>

                <span>${icons[i]}</span>

                <h3>${formatTemp(temp + offset)}</h3>

                <p>
                    Low: ${formatTemp(temp + offset - 6)}
                </p>

                <p>${conditions[i]}</p>

            </article>

        `;

    }).join("");
}


// ==========================================
// AIR QUALITY STATUS (US AQI)
// ==========================================

function getAQIStatus(aqi) {

    if (aqi <= 50) return "Good";

    if (aqi <= 100) return "Moderate";

    if (aqi <= 150)
        return "Unhealthy for Sensitive Groups";

    if (aqi <= 200) return "Unhealthy";

    if (aqi <= 300) return "Very Unhealthy";

    return "Hazardous";
}


// ==========================================
// UV INDEX STATUS
// ==========================================

function getUVStatus(uv) {

    if (uv <= 2) return "Low";

    if (uv <= 5) return "Moderate";

    if (uv <= 7) return "High";

    if (uv <= 10) return "Very High";

    return "Extreme";
}


// ==========================================
// WEATHER HIGHLIGHTS
// ==========================================

function renderHighlights() {

    const data = weatherData[currentCity];

    const highlights = [

        ["💧", "Humidity", `${data.humidity}%`],

        ["💨", "Wind Speed", `${data.wind} km/h`],

        ["☀️", "UV Index",
            `${data.uv} - ${getUVStatus(data.uv)}`],

        ["👁️", "Visibility", "10 km"],

        ["🌡️", "Pressure", "1012 hPa"],

        ["🍃", "Air Quality (US AQI)",
            `${data.aqi} - ${getAQIStatus(data.aqi)}`],

        ["🌅", "Sunrise", "6:45 AM"],

        ["🌇", "Sunset", "6:05 PM"],

        ["🌡️", "Feels Like",
            formatTemp(data.temp + 2)]

    ];

    $("highlights").innerHTML = highlights.map(
        item => `

        <article class="card highlight-card">

            <span>${item[0]}</span>

            <p>${item[1]}</p>

            <h3>${item[2]}</h3>

        </article>

    `).join("");
}


// ==========================================
// CITY SEARCH
// ==========================================

function searchCity(city) {

    let key = city.toLowerCase().trim();

    if (key === "bengaluru") {
        key = "bangalore";
    }

    if (key === "mysore") {
        key = "mysuru";
    }

    if (key === "") {

        $("message").textContent =
            "Please enter a city name.";

        return;
    }

    if (!Object.hasOwn(weatherData, key)) {

        $("message").textContent =
            "City unavailable in demo. Try Kolhapur, Pune, Mumbai, Delhi, Bangalore or Mysuru.";

        return;
    }

    currentCity = key;

    recentCities = [

        key,

        ...recentCities.filter(
            item => item !== key
        )

    ].slice(0, 5);

    localStorage.setItem(
        "recentCities",
        JSON.stringify(recentCities)
    );

    $("message").textContent =
        `Showing sample weather for ${weatherData[key].name}.`;

    renderWeather();
}

$("searchForm").addEventListener(
    "submit", function(event) {

    event.preventDefault();

    searchCity($("cityInput").value);

    $("cityInput").value = "";
});


// ==========================================
// FAVOURITE CITIES
// ==========================================

$("favouriteBtn").addEventListener(
    "click", function() {

    if (favourites.includes(currentCity)) {

        favourites = favourites.filter(
            city => city !== currentCity
        );

    } else {

        favourites.push(currentCity);
    }

    localStorage.setItem(
        "favouriteCities",
        JSON.stringify(favourites)
    );

    renderSavedCities();
});


// ==========================================
// RECENT AND FAVOURITE CITY BUTTONS
// ==========================================

function renderCityButtons(
    container, cities, emptyText
) {

    container.replaceChildren();

    const validCities = cities.filter(
        city => Object.hasOwn(weatherData, city)
    );

    if (validCities.length === 0) {

        const text = document.createElement("p");

        text.textContent = emptyText;

        container.appendChild(text);

        return;
    }

    validCities.forEach(city => {

        const button = document.createElement("button");

        button.textContent = weatherData[city].name;

        button.addEventListener(
            "click", () => searchCity(city)
        );

        container.appendChild(button);
    });
}

function renderSavedCities() {

    renderCityButtons(

        $("recentCities"),

        recentCities,

        "No recent searches."

    );

    renderCityButtons(

        $("favouriteCities"),

        favourites,

        "No favourite cities yet."

    );

    $("favouriteBtn").textContent =
        favourites.includes(currentCity)
            ? "★ Saved"
            : "☆ Save City";
}


// ==========================================
// DARK AND LIGHT MODE
// ==========================================

const savedTheme = localStorage.getItem("weatherTheme");

if (savedTheme === "light") {

    document.body.classList.add("light");
}

function updateThemeButton() {

    $("themeBtn").textContent =
        document.body.classList.contains("light")
            ? "🌙"
            : "☀️";
}

$("themeBtn").addEventListener(
    "click", function() {

    document.body.classList.toggle("light");

    localStorage.setItem(

        "weatherTheme",

        document.body.classList.contains("light")
            ? "light"
            : "dark"

    );

    updateThemeButton();

    drawChart();
});


// ==========================================
// CELSIUS AND FAHRENHEIT TOGGLE
// ==========================================

$("unitBtn").addEventListener(
    "click", function() {

    unit = unit === "C" ? "F" : "C";

    localStorage.setItem("weatherUnit", unit);

    renderWeather();
});


// ==========================================
// SMART WEATHER RECOMMENDATIONS
// ==========================================

function renderRecommendations() {

    const data = weatherData[currentCity];

    const temp = data.temp;

    const condition = data.condition.toLowerCase();

    const humidity = data.humidity;

    const wind = data.wind;

    const aqi = data.aqi;

    const uv = data.uv;

    let clothing = "";

    let activity = "";

    let tips = [];


    // --------------------------------------
    // CLOTHING RECOMMENDATIONS
    // --------------------------------------

    if (temp >= 35) {

        clothing =
            "Wear loose cotton clothes, sunglasses and a hat. Avoid heavy clothing.";

    } else if (temp >= 28) {

        clothing =
            "Wear lightweight cotton clothes, a T-shirt and comfortable footwear.";

    } else if (temp >= 22) {

        clothing =
            "Wear comfortable casual clothes and breathable footwear.";

    } else if (temp >= 15) {

        clothing =
            "Wear full-sleeve clothes or a light jacket.";

    } else {

        clothing =
            "Wear warm clothes, a sweater and a jacket.";
    }

    if (condition.includes("rain")) {

        clothing +=
            " Carry an umbrella or raincoat.";
    }


    // --------------------------------------
    // OUTDOOR ACTIVITY RECOMMENDATIONS
    // --------------------------------------

    if (aqi > 150) {

        activity =
            "Consider indoor activities because of unhealthy sample air quality.";

    } else if (aqi > 100) {

        activity =
            "Sensitive groups should consider reducing strenuous outdoor activities.";

    } else if (condition.includes("rain")) {

        activity =
            "Consider indoor workouts, reading or yoga during rainy conditions.";

    } else if (temp >= 35) {

        activity =
            "Avoid strenuous afternoon activities. Consider cooler morning or evening hours.";

    } else if (wind >= 30) {

        activity =
            "Avoid exposed outdoor locations during strong winds.";

    } else if (humidity >= 80) {

        activity =
            "Choose light outdoor activities and take regular breaks.";

    } else {

        activity =
            "The sample conditions may suit walking, jogging, cycling and outdoor activities.";
    }


    // --------------------------------------
    // SMART WEATHER TIPS
    // --------------------------------------

    if (temp >= 28) {

        tips.push("Stay hydrated.");
    }

    if (condition.includes("rain")) {

        tips.push("Carry an umbrella.");
    }

    if (uv >= 3) {

        tips.push(
            "Use sunscreen and sun protection."
        );
    }

    if (humidity >= 80) {

        tips.push(
            "Avoid prolonged strenuous activity in humid conditions."
        );
    }

    if (aqi > 150) {

        tips.push(
            "Limit strenuous outdoor exposure."
        );
    }

    if (wind >= 30) {

        tips.push(
            "Be careful in exposed outdoor areas."
        );
    }

    if (tips.length === 0) {

        tips.push(
            "Wear comfortable clothes and stay hydrated."
        );
    }

    tips.push(
        "Check a live forecast before making plans."
    );


    // UPDATE RECOMMENDATION CARDS

    $("clothingAdvice").textContent = clothing;

    $("activityAdvice").textContent = activity;

    $("weatherAdvice").textContent = tips.join(" ");
}


// ==========================================
// RECOMMENDATION DETAILS POPUP
// ==========================================

function showAdvice(id, title) {

    const data = weatherData[currentCity];

    const advice = $(id).textContent;

    const details = {

        clothingAdvice:
            `Current sample temperature: ${formatTemp(data.temp)}. ` +
            `Weather condition: ${data.condition}. ` +
            `Humidity: ${data.humidity}%.`,

        activityAdvice:
            `Sample air quality: ${data.aqi} (${getAQIStatus(data.aqi)}). ` +
            `Wind speed: ${data.wind} km/h. ` +
            `Temperature: ${formatTemp(data.temp)}.`,

        weatherAdvice:
            `Sample UV index: ${data.uv} (${getUVStatus(data.uv)}). ` +
            `Humidity: ${data.humidity}%. ` +
            `Weather condition: ${data.condition}.`
    };

    const modal = $("adviceModal");

    const content =
        `City: ${data.name}, India\n\n` +
        `${advice}\n\n` +
        `${details[id] || ""}`;

    if (!modal || !$("modalTitle") || !$("modalContent")) {

        alert(title + "\n\n" + content);

        return;
    }

    $("modalTitle").textContent = title;

    $("modalContent").textContent = content;

    $("modalContent").style.whiteSpace = "pre-line";

    modal.showModal();
}


// ==========================================
// TEMPERATURE TREND GRAPH
// ==========================================

function drawChart() {

    const canvas = $("temperatureChart");

    const ctx = canvas.getContext("2d");

    const width = canvas.clientWidth;

    const height = 260;

    const dpr = window.devicePixelRatio || 1;

    if (width === 0) return;

    canvas.width = width * dpr;

    canvas.height = height * dpr;

    ctx.scale(dpr, dpr);

    const values = getHourlyTemperatures().map(
        convertTemp
    );

    // Actual time labels

    const labels = getHourlyTimes();

    const padding = 35;

    const min = Math.min(...values) - 2;

    const max = Math.max(...values) + 2;

    const styles = getComputedStyle(document.body);

    const textColor = styles.getPropertyValue(
        "--muted"
    ).trim();

    const borderColor = styles.getPropertyValue(
        "--border"
    ).trim();

    const points = values.map((value, i) => ({

        x: padding +
            i * (width - padding * 2) /
            (values.length - 1),

        y: height - padding -
            (value - min) / (max - min) *
            (height - padding * 2)

    }));


    // DRAW GRID LINES

    ctx.strokeStyle = borderColor;

    ctx.lineWidth = 1;

    for (let i = 0; i < 5; i++) {

        const y = padding +
            i * (height - padding * 2) / 4;

        ctx.beginPath();

        ctx.moveTo(padding, y);

        ctx.lineTo(width - padding, y);

        ctx.stroke();
    }


    // DRAW GRADIENT BACKGROUND

    const gradient = ctx.createLinearGradient(
        0, 0, 0, height
    );

    gradient.addColorStop(
        0, "rgba(59,130,246,0.45)"
    );

    gradient.addColorStop(
        1, "rgba(59,130,246,0)"
    );

    ctx.beginPath();

    points.forEach((point, i) => {

        if (i === 0) {

            ctx.moveTo(point.x, point.y);

        } else {

            ctx.lineTo(point.x, point.y);
        }
    });

    ctx.lineTo(
        points[points.length - 1].x,
        height - padding
    );

    ctx.lineTo(
        points[0].x,
        height - padding
    );

    ctx.closePath();

    ctx.fillStyle = gradient;

    ctx.fill();


    // DRAW TEMPERATURE LINE

    ctx.beginPath();

    ctx.strokeStyle = "#3b82f6";

    ctx.lineWidth = 3;

    ctx.lineJoin = "round";

    points.forEach((point, i) => {

        if (i === 0) {

            ctx.moveTo(point.x, point.y);

        } else {

            ctx.lineTo(point.x, point.y);
        }
    });

    ctx.stroke();


    // DRAW TEMPERATURE POINTS AND TIMINGS

    ctx.font = width < 400
        ? "10px Segoe UI"
        : "12px Segoe UI";

    ctx.textAlign = "center";

    points.forEach((point, i) => {

        ctx.beginPath();

        ctx.arc(
            point.x,
            point.y,
            5,
            0,
            Math.PI * 2
        );

        ctx.fillStyle = "#3b82f6";

        ctx.fill();

        ctx.fillStyle = textColor;

        // Temperature label

        ctx.fillText(

            `${values[i]}°${unit}`,

            point.x,

            point.y - 12
        );

        // Actual hourly timing

        ctx.fillText(

            labels[i],

            point.x,

            height - 10
        );
    });
}


// ==========================================
// AUTOMATIC TIME REFRESH
// ==========================================

let previousHour = getHourlyTimes()[0];

setInterval(() => {

    updateClock();

    const currentHour = getHourlyTimes()[0];

    if (currentHour !== previousHour) {

        previousHour = currentHour;

        renderHourly();

        renderWeekly();

        drawChart();
    }

}, 1000);


// ==========================================
// RESPONSIVE GRAPH
// ==========================================

window.addEventListener("resize", drawChart);


// ==========================================
// INITIALIZE APPLICATION
// ==========================================

updateClock();

updateThemeButton();

renderWeather();


// ==========================================
// END OF SCRIPT
// ==========================================
