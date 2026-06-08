import axios from "axios";
import pool from "../../config/db";

export const getCitiesAnalytics = async (
  cities: string[]
) => {
  const weatherData = [];

  for (const city of cities) {
    const geoResponse = await axios.get(
      `https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=1`
    );

    if (!geoResponse.data.results?.length) {
      continue;
    }

    const { latitude, longitude } =
      geoResponse.data.results[0];

    const weatherResponse = await axios.get(
      `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m`
    );

    const temp =
      weatherResponse.data.current.temperature_2m;

    weatherData.push({
      city,
      temp,
    });

    await pool.query(
      `INSERT INTO weather_logs(city,temperature)
       VALUES($1,$2)`,
      [city, temp]
    );
  }

  const averageTemperature =
    weatherData.reduce(
      (sum, item) => sum + item.temp,
      0
    ) / weatherData.length;

  const highestTemperature =
    weatherData.reduce((a, b) =>
      a.temp > b.temp ? a : b
    );

  const lowestTemperature =
    weatherData.reduce((a, b) =>
      a.temp < b.temp ? a : b
    );

  const hotCities = weatherData
    .filter((item) => item.temp > 30)
    .map((item) => item.city);

  return {
    averageTemperature,
    highestTemperature,
    lowestTemperature,
    hotCities,
  };
};

export const getCityAnalytics = async (
  city: string
) => {
  const geoResponse = await axios.get(
    `https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=1`
  );

  const { latitude, longitude } =
    geoResponse.data.results[0];

  const weatherResponse = await axios.get(
    `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m&daily=temperature_2m_max,temperature_2m_min&forecast_days=5`
  );

  const currentTemperature =
    weatherResponse.data.current.temperature_2m;

  const minForecastTemperature = Math.min(
    ...weatherResponse.data.daily.temperature_2m_min
  );

  const maxForecastTemperature = Math.max(
    ...weatherResponse.data.daily.temperature_2m_max
  );

  return {
    city,
    currentTemperature,
    minForecastTemperature,
    maxForecastTemperature,
    warning:
      currentTemperature > 35
        ? "Temperature exceeds 35°C"
        : null,
  };
};