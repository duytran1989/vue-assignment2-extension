<template>
  <div class="weather-widget" aria-label="Current weather information" aria-live="polite">
    <div class="weather-widget__header">
      <h3 class="weather-widget__title">Weather</h3>
      <span v-if="locationName" class="weather-widget__loc">{{ locationName }}</span>
    </div>

    <div v-if="loading" class="weather-widget__loading">
      <span class="weather-spinner" aria-hidden="true"></span>
      Fetching weather…
    </div>

    <div v-else-if="error" class="weather-widget__error" role="alert">{{ error }}</div>

    <div v-else-if="weather" class="weather-widget__data">
      <div class="weather-widget__main">
        <span class="weather-widget__icon" aria-hidden="true">{{ weatherIcon }}</span>
        <span class="weather-widget__temp" aria-label="{{ weather.temperature }} degrees Celsius">
          {{ weather.temperature }}°C
        </span>
      </div>
      <dl class="weather-widget__details">
        <div class="weather-detail">
          <dt>Wind</dt>
          <dd>{{ weather.windspeed }} km/h</dd>
        </div>
        <div class="weather-detail">
          <dt>Humidity</dt>
          <dd>{{ weather.humidity }}%</dd>
        </div>
        <div class="weather-detail">
          <dt>Condition</dt>
          <dd>{{ weatherLabel }}</dd>
        </div>
      </dl>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'

const loading = ref(true)
const error = ref('')
const weather = ref(null)
const locationName = ref('')

const WMO_MAP = {
  0:  { icon: '☀️', label: 'Clear sky' },
  1:  { icon: '🌤️', label: 'Mainly clear' },
  2:  { icon: '⛅', label: 'Partly cloudy' },
  3:  { icon: '☁️', label: 'Overcast' },
  45: { icon: '🌫️', label: 'Foggy' },
  48: { icon: '🌫️', label: 'Icy fog' },
  51: { icon: '🌦️', label: 'Light drizzle' },
  53: { icon: '🌦️', label: 'Drizzle' },
  55: { icon: '🌧️', label: 'Heavy drizzle' },
  61: { icon: '🌧️', label: 'Light rain' },
  63: { icon: '🌧️', label: 'Rain' },
  65: { icon: '🌧️', label: 'Heavy rain' },
  71: { icon: '🌨️', label: 'Light snow' },
  73: { icon: '🌨️', label: 'Snow' },
  75: { icon: '❄️', label: 'Heavy snow' },
  80: { icon: '🌦️', label: 'Rain showers' },
  81: { icon: '🌧️', label: 'Showers' },
  82: { icon: '🌧️', label: 'Heavy showers' },
  95: { icon: '⛈️', label: 'Thunderstorm' },
  99: { icon: '⛈️', label: 'Severe storm' }
}

const weatherIcon = computed(() => WMO_MAP[weather.value?.weathercode]?.icon || '🌡️')
const weatherLabel = computed(() => WMO_MAP[weather.value?.weathercode]?.label || 'Unknown')

async function fetchWeather(lat, lon, label) {
  locationName.value = label
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&hourly=relative_humidity_2m&forecast_days=1`
    const res = await fetch(url)
    if (!res.ok) throw new Error('Network error')
    const data = await res.json()
    const cw = data.current_weather
    const humidity = data.hourly?.relative_humidity_2m?.[0] ?? '—'
    weather.value = {
      temperature: Math.round(cw.temperature),
      windspeed: Math.round(cw.windspeed),
      weathercode: cw.weathercode,
      humidity
    }
  } catch {
    error.value = 'Weather data unavailable.'
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      pos => fetchWeather(pos.coords.latitude.toFixed(4), pos.coords.longitude.toFixed(4), 'Your location'),
      () => fetchWeather(-33.8688, 151.2093, 'Sydney, AU'),
      { timeout: 5000 }
    )
  } else {
    fetchWeather(-33.8688, 151.2093, 'Sydney, AU')
  }
})
</script>

<style scoped>
.weather-widget {
  background: var(--clr-surface);
  border: 1.5px solid var(--clr-border);
  border-radius: var(--radius-lg);
  padding: 20px;
  min-width: 200px;
}

.weather-widget__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 14px;
}

.weather-widget__title {
  font-family: var(--font-display);
  font-size: 1rem;
  color: var(--clr-ink);
}

.weather-widget__loc {
  font-size: 0.75rem;
  color: var(--clr-muted);
  text-align: right;
}

.weather-widget__loading {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.85rem;
  color: var(--clr-muted);
}

.weather-spinner {
  display: inline-block;
  width: 14px; height: 14px;
  border: 2px solid var(--clr-border);
  border-top-color: var(--clr-accent);
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }

.weather-widget__error { font-size: 0.82rem; color: #e74c3c; }

.weather-widget__main {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 14px;
}

.weather-widget__icon { font-size: 2.2rem; line-height: 1; }

.weather-widget__temp {
  font-family: var(--font-display);
  font-size: 1.8rem;
  color: var(--clr-ink);
  line-height: 1;
}

.weather-widget__details {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.weather-detail {
  display: flex;
  justify-content: space-between;
  font-size: 0.82rem;
}

.weather-detail dt { color: var(--clr-muted); }
.weather-detail dd { font-weight: 600; color: var(--clr-ink); }
</style>
