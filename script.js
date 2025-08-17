// OpenWeatherMap API key and URL
//const API_KEY = '291ad85e7cc0d1f6bf04f490c3fe35df';
const { API_KEY } = CONFIG;
const API_URL = 'https://api.openweathermap.org/data/2.5/weather';
const FORECAST_API_URL = 'https://api.openweathermap.org/data/2.5/forecast';

// DOM elements
const currentWeather = document.getElementById('currentWeather');
const forecastContainer = document.getElementById('forecastContainer');
const loading = document.getElementById('loading');
const error = document.getElementById('error');
const errorMessage = document.getElementById('errorMessage');
const retryBtn = document.getElementById('retryBtn');
const locationInput = document.getElementById('locationInput');
const searchBtn = document.getElementById('searchBtn');
const unitToggle = document.getElementById('unitToggle');
const unitText = document.getElementById('unitText');

// State
let isCelsius = true;
let lastSearch = 'London'; // Default location

// Event Listeners
searchBtn.addEventListener('click', () => {
    const location = locationInput.value.trim();
    if (location) {
        lastSearch = location;
        fetchWeather(location);
    }
});

locationInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        const location = locationInput.value.trim();
        if (location) {
            lastSearch = location;
            fetchWeather(location);
        }
    }
});

unitToggle.addEventListener('click', toggleTemperatureUnit);
retryBtn.addEventListener('click', () => fetchWeather(lastSearch));

// Initialize
fetchWeather(lastSearch);

// Functions
async function fetchWeather(location) {
    try {
        showLoading();
        
        const currentResponse = await fetch(`${API_URL}?q=${location}&appid=${API_KEY}&units=metric`);
        if (!currentResponse.ok) throw new Error('Location not found');
        
        const currentData = await currentResponse.json();
        
        const forecastResponse = await fetch(`${FORECAST_API_URL}?q=${location}&appid=${API_KEY}&units=metric`);
        if (!forecastResponse.ok) throw new Error('Forecast data unavailable');
        
        const forecastData = await forecastResponse.json();
        
        displayWeather(currentData, forecastData);
        hideError();
    } catch (err) {
        showError(err.message);
    }
}

function displayWeather(currentData, forecastData) {
    // Current Weather
    document.getElementById('currentTemp').textContent = `${Math.round(currentData.main.temp)}°`;
    document.getElementById('currentCondition').textContent = currentData.weather[0].description;
    document.getElementById('currentLocation').textContent = `${currentData.name}, ${currentData.sys.country}`;
    document.getElementById('humidity').textContent = `${currentData.main.humidity}%`;
    document.getElementById('windSpeed').textContent = `${Math.round(currentData.wind.speed * 3.6)} km/h`;
    document.getElementById('pressure').textContent = `${currentData.main.pressure} hPa`;
    document.getElementById('feelsLike').textContent = `${Math.round(currentData.main.feels_like)}°`;
    
    // Weather icon - Using placeholder since real icons would require OpenWeatherMap's icon set
    document.getElementById('currentIcon').src = `https://openweathermap.org/img/wn/${currentData.weather[0].icon}@2x.png`;
    document.getElementById('currentIcon').alt = `Weather icon showing ${currentData.weather[0].description}`;
    document.getElementById('currentIcon').style.width = '100%';
    document.getElementById('currentIcon').style.height = '100%';
    
    // Forecast
    forecastContainer.innerHTML = '';
    
    // Group forecast by day (every 24 hours)
    const dailyForecast = [];
    for (let i = 0; i < forecastData.list.length; i += 8) {
        dailyForecast.push(forecastData.list[i]);
    }
    
    dailyForecast.slice(0, 5).forEach(day => {
        const date = new Date(day.dt * 1000);
        const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
        
        const forecastCard = document.createElement('div');
        forecastCard.className = 'forecast-card p-4 rounded-lg text-center min-w-[120px] flex-grow';
        forecastCard.innerHTML = `
            <p class="font-medium text-slate-700">${dayName}</p>
            <div class="weather-icon w-12 h-12 mx-auto my-3">
                <img src="https://openweathermap.org/img/wn/${day.weather[0].icon}.png" 
                     alt="Weather icon showing ${day.weather[0].description}" 
                     style="width:100%;height:100%;object-fit:contain" />
            </div>
            <div class="flex justify-center gap-2">
                <p class="font-semibold text-blue-600">${Math.round(day.main.temp_max)}°</p>
                <p class="text-slate-500">${Math.round(day.main.temp_min)}°</p>
            </div>
        `;
        
        forecastContainer.appendChild(forecastCard);
    });
    
    // Update UI
    currentWeather.classList.remove('hidden');
    forecastContainer.classList.remove('hidden');
    loading.classList.add('hidden');
}

function getWeatherIconUrl(condition) {
    // This is a placeholder - in a real app you would use OpenWeatherMap's icon set
    const icons = {
        'Clear': 'https://storage.googleapis.com/workspace-0f70711f-8b4e-4d94-86f1-2a93ccde5887/image/94c444c9-8850-40b3-b30d-bfb0620e4f2a.png',
        'Clouds': 'https://storage.googleapis.com/workspace-0f70711f-8b4e-4d94-86f1-2a93ccde5887/image/962589a8-c27f-411b-9329-acb53c6008a1.png',
        'Rain': 'https://storage.googleapis.com/workspace-0f70711f-8b4e-4d94-86f1-2a93ccde5887/image/7de64ac8-8500-43ed-8fb6-3f56425f0a20.png',
        'Snow': 'https://storage.googleapis.com/workspace-0f70711f-8b4e-4d94-86f1-2a93ccde5887/image/b39f4f9f-7bcd-40e4-8901-80fd2c26f322.png',
        'Thunderstorm': 'https://storage.googleapis.com/workspace-0f70711f-8b4e-4d94-86f1-2a93ccde5887/image/1d931478-b969-4668-84ed-9ae28cf7870d.png',
        'Drizzle': 'https://storage.googleapis.com/workspace-0f70711f-8b4e-4d94-86f1-2a93ccde5887/image/738baaa4-4db3-4fda-8b59-a45dbf7f9915.png'
    };
    
    return icons[condition] || 'https://storage.googleapis.com/workspace-0f70711f-8b4e-4d94-86f1-2a93ccde5887/image/763e7ad5-e62f-4077-98f5-75f867a9d658.png';
}

function toggleTemperatureUnit() {
    isCelsius = !isCelsius;
    unitText.textContent = isCelsius ? '°C' : '°F';
    fetchWeather(lastSearch); // Refetch data with new unit
}

function showLoading() {
    loading.classList.remove('hidden');
    currentWeather.classList.add('hidden');
    forecastContainer.classList.add('hidden');
    error.classList.add('hidden');
}

function showError(message) {
    errorMessage.textContent = message || 'An error occurred';
    error.classList.remove('hidden');
    loading.classList.add('hidden');
    currentWeather.classList.add('hidden');
    forecastContainer.classList.add('hidden');
}

function hideError() {
    error.classList.add('hidden');
}