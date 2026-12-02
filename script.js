const apiKey = "YOUR API KEY ";

// State Management for C/F Toggle
let isCelsius = true;
let currentWeatherData = null;
let currentForecastData = null;

const emojiMap = {
    "01": "☀️", "02": "🌤️", "03": "☁️", "04": "☁️",
    "09": "🌧️", "10": "🌦️", "11": "⛈️", "13": "❄️", "50": "🌫️"
};

function getEmoji(iconCode) {
    return emojiMap[iconCode.substring(0, 2)] || "🌈";
}

// Converts temperature based on the toggle switch
function convertTemp(tempInC) {
    if (isCelsius) return Math.round(tempInC);
    return Math.round((tempInC * 9/5) + 32);
}

// Triggered when the toggle switch is clicked
function toggleUnits() {
    isCelsius = !document.getElementById("unitToggle").checked;
    
    // Update label opacity for visual feedback
    document.getElementById("label-c").style.opacity = isCelsius ? "1" : "0.5";
    document.getElementById("label-f").style.opacity = isCelsius ? "0.5" : "1";

    // Re-render UI immediately with new data if a city has been searched
    if (currentWeatherData) renderWeatherUI();
    if (currentForecastData) renderForecastUI();
}

async function getWeather() {
    const city = document.getElementById("city").value;
    if (!city) return;

    try {
        const res = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${apiKey}`);
        currentWeatherData = await res.json();
        
        if (currentWeatherData.cod !== 200) return alert("City not found");

        renderWeatherUI();
        getForecast(currentWeatherData.coord.lat, currentWeatherData.coord.lon);
    } catch (err) { console.error(err); }
}

function renderWeatherUI() {
    const data = currentWeatherData;
    
    // Text Updates
    document.getElementById("temp").innerText = convertTemp(data.main.temp) + "°";
    document.getElementById("cityName").innerText = data.name;
    document.getElementById("desc").innerText = data.weather[0].main;
    document.getElementById("humidity").innerText = data.main.humidity + "%";
    document.getElementById("wind").innerText = Math.round(data.wind.speed) + " km/h";

    // Background & Celestial Logic
    const sky = document.getElementById("sky-element");
    const condition = data.weather[0].main.toLowerCase();
    const isDay = data.weather[0].icon.includes("d");
    
    sky.className = "celestial";
    void sky.offsetWidth; // Restart animation

    let bgClass = isDay ? "day-" : "night-";
    
    if (condition.includes("cloud")) bgClass += "cloudy";
    else if (condition.includes("rain") || condition.includes("drizzle") || condition.includes("thunder")) bgClass += "rain";
    else bgClass += "clear";

    document.body.className = bgClass;

    if (isDay) {
        sky.classList.add("sun");
        document.body.classList.remove("night-mode");
    } else {
        sky.classList.add("moon");
        document.body.classList.add("night-mode");
    }
}

async function getForecast(lat, lon) {
    try {
        const res = await fetch(`https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=metric&appid=${apiKey}`);
        currentForecastData = await res.json();
        renderForecastUI();
    } catch (err) { console.error(err); }
}

function renderForecastUI() {
    const data = currentForecastData;
    
    // Update summary text with converted highs/lows
    const hoursData = data.list.slice(0, 8);
    const temps = hoursData.map(h => h.main.temp);
    document.getElementById("hourly-summary").innerText = 
        `${data.list[0].weather[0].description}. Highs ${convertTemp(Math.max(...temps))}° and lows ${convertTemp(Math.min(...temps))}°.`;

    // Hourly UI
    let hourlyHtml = "";
    hoursData.forEach(h => {
        const time = new Date(h.dt * 1000).getHours() + ":00";
        hourlyHtml += `<div class="hour-item">
            <span style="opacity:0.6; font-size:0.8rem">${time}</span>
            <span class="weather-emoji">${getEmoji(h.weather[0].icon)}</span>
            <span style="font-weight: 500">${convertTemp(h.main.temp)}°</span>
        </div>`;
    });
    document.getElementById("hourly-list").innerHTML = hourlyHtml;

    // Daily UI
    let dailyHtml = "";
    for (let i = 0; i < data.list.length; i += 8) {
        const d = data.list[i];
        const day = new Date(d.dt * 1000).toLocaleDateString('en-US', { weekday: 'long' });
        dailyHtml += `<div class="forecast-item">
            <span style="flex:1">${day}</span>
            <span style="font-size:1.6rem; flex:1; text-align:center">${getEmoji(d.weather[0].icon)}</span>
            <span style="font-weight:600; flex:1; text-align:right">${convertTemp(d.main.temp)}°</span>
        </div>`;
    }
    document.getElementById("forecast-list").innerHTML = dailyHtml;
}