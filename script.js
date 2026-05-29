const weatherForm = document.getElementById("weather-form");
const cityInput = document.getElementById("city-input");
const message = document.getElementById("message");

const weatherCard = document.getElementById("weather-card");
const cityName = document.getElementById("city-name");
const temperature = document.getElementById("temperature");
const humidity = document.getElementById("humidity");
const windSpeed = document.getElementById("wind-speed");
const weatherCode = document.getElementById("weather-code");

weatherForm.addEventListener("submit", async function (event) {
  event.preventDefault();

  const city = cityInput.value.trim();

  if (city === "") {
    showMessage("Please enter a city name.");
    return;
  }

  await getWeather(city);
});

async function getWeather(city) {
  try {
    showMessage("Loading weather data...");
    weatherCard.classList.add("hidden");

    const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`;

    const geoResponse = await fetch(geoUrl);

    if (!geoResponse.ok) {
      throw new Error("Failed to fetch city data.");
    }

    const geoData = await geoResponse.json();

    if (!geoData.results || geoData.results.length === 0) {
      throw new Error("City not found. Please enter a valid city name.");
    }

    const location = geoData.results[0];

    const latitude = location.latitude;
    const longitude = location.longitude;
    const displayName = `${location.name}, ${location.country}`;

    const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code`;

    const weatherResponse = await fetch(weatherUrl);

    if (!weatherResponse.ok) {
      throw new Error("Failed to fetch weather data.");
    }

    const weatherData = await weatherResponse.json();

    const currentWeather = weatherData.current;

    renderWeather(displayName, currentWeather);
    showMessage("");

  } catch (error) {
    weatherCard.classList.add("hidden");
    showMessage(error.message);
  }
}

function renderWeather(name, currentWeather) {
  cityName.textContent = name;
  temperature.textContent = currentWeather.temperature_2m;
  humidity.textContent = currentWeather.relative_humidity_2m;
  windSpeed.textContent = currentWeather.wind_speed_10m;
  weatherCode.textContent = getWeatherDescription(currentWeather.weather_code);

  weatherCard.classList.remove("hidden");
}

function showMessage(text) {
  message.textContent = text;
}

function getWeatherDescription(code) {
  const weatherCodes = {
    0: "Clear sky",
    1: "Mainly clear",
    2: "Partly cloudy",
    3: "Overcast",
    45: "Fog",
    48: "Depositing rime fog",
    51: "Light drizzle",
    53: "Moderate drizzle",
    55: "Dense drizzle",
    61: "Slight rain",
    63: "Moderate rain",
    65: "Heavy rain",
    71: "Slight snow",
    73: "Moderate snow",
    75: "Heavy snow",
    80: "Rain showers",
    95: "Thunderstorm"
  };

  return weatherCodes[code] || "Weather condition unavailable";
}