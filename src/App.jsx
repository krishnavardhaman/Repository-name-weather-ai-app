import { useState } from "react";
import axios from "axios";

function App() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const apiKey = "23fd73463492587cbd633928dd36fc37";

  // ---------------- SEARCH WEATHER ----------------
  const handleSearch = async () => {
    if (city.trim() === "") {
      setError("Please enter a city name.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setWeather(null);
      setForecast([]);

      const weatherResponse = await axios.get(
        "https://api.openweathermap.org/data/2.5/weather",
        {
          params: {
            q: city,
            appid: apiKey,
            units: "metric",
          },
        }
      );

      setWeather(weatherResponse.data);

      const forecastResponse = await axios.get(
        "https://api.openweathermap.org/data/2.5/forecast",
        {
          params: {
            q: city,
            appid: apiKey,
            units: "metric",
          },
        }
      );

      const dailyData = forecastResponse.data.list.filter(
        (item, index) => index % 8 === 0
      );

      setForecast(dailyData);
    } catch (err) {
      setError("City not found or API error");
    } finally {
      setLoading(false);
    }
  };

  // ---------------- CURRENT LOCATION ----------------
  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      setError("Geolocation not supported.");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          setLoading(true);
          setError("");

          const { latitude, longitude } = position.coords;

          const weatherResponse = await axios.get(
            "https://api.openweathermap.org/data/2.5/weather",
            {
              params: {
                lat: latitude,
                lon: longitude,
                appid: apiKey,
                units: "metric",
              },
            }
          );

          setWeather(weatherResponse.data);

          const forecastResponse = await axios.get(
            "https://api.openweathermap.org/data/2.5/forecast",
            {
              params: {
                lat: latitude,
                lon: longitude,
                appid: apiKey,
                units: "metric",
              },
            }
          );

          const dailyData = forecastResponse.data.list.filter(
            (item, index) => index % 8 === 0
          );

          setForecast(dailyData);
          setCity(weatherResponse.data.name);
        } catch (err) {
          setError("Unable to get weather for your location.");
        } finally {
          setLoading(false);
        }
      },
      () => {
        setError("Location permission denied.");
      }
    );
  };

  return (
    <div style={{ padding: "30px", fontFamily: "Arial" }}>
      <h1>🌤️ AI Weather App</h1>

      <div className="search-box">
        <input
          type="text"
          placeholder="Enter city name..."
          value={city}
          onChange={(e) => setCity(e.target.value)}
        />

        <button onClick={handleSearch}>Search</button>

        <button onClick={getCurrentLocation}>
          📍 My Location
        </button>
      </div>

      {error && <p style={{ color: "red" }}>{error}</p>}
      {loading && <p>Loading weather...</p>}

      {weather && (
        <div>
          <h2>{weather.name}</h2>
          <p>🌡 Temperature: {weather.main.temp}°C</p>
          <p>💧 Humidity: {weather.main.humidity}%</p>
          <p>🌬 Wind: {weather.wind.speed} m/s</p>
          <p>☁️ Condition: {weather.weather[0].description}</p>
        </div>
      )}

      {forecast.length > 0 && (
        <div>
          <h2>5-Day Forecast</h2>

          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
            {forecast.map((item, index) => (
              <div
                key={index}
                style={{
                  border: "1px solid gray",
                  padding: "10px",
                  borderRadius: "10px",
                  minWidth: "120px",
                }}
              >
                <p>{new Date(item.dt_txt).toDateString()}</p>
                <p>🌡 {item.main.temp}°C</p>
                <p>☁️ {item.weather[0].main}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      <hr />
      <p>Developed by Sai Krishna Prasad</p>
    </div>
  );
}

export default App;