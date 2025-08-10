import { FontAwesome } from '@expo/vector-icons';
import axios from 'axios';
import { LinearGradient } from 'expo-linear-gradient';
import * as Location from 'expo-location';
import { useState } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Button } from 'react-native-elements';
import Animated, { FadeIn, FadeInUp } from 'react-native-reanimated';
import { useUnit } from '../context/UnitContext';
import { getBackground } from '../utils/backgrounds';

interface WeatherData {
  main: {
    temp: number;
    feels_like: number;
    humidity: number;
    pressure: number;
  };
  weather: Array<{
    main: string;
    description: string;
  }>;
  wind: {
    speed: number;
  };
  clouds?: {
    all: number;
  };
  visibility: number;
  sys: {
    sunrise: number;
    sunset: number;
  };
  name: string;
}

const getWeatherIcon = (condition: string) => {
  switch (condition) {
    case 'Clear': return 'sun-o';
    case 'Rain': return 'tint';
    case 'Clouds': return 'cloud';
    case 'Thunderstorm': return 'bolt';
    case 'Snow': return 'snowflake-o';
    case 'Mist': return 'align-justify';
    default: return 'question';
  }
};

export default function App() {
  const [city, setCity] = useState('');
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const { unit, toggleUnit, convertTemp } = useUnit();

  const API_KEY = '63eff362cebdc55a7fd249bac434e38f';
  const API_URL = 'https://api.openweathermap.org/data/2.5/weather?units=metric&q=';

  const fetchWeather = async () => {
    if (!city.trim()) {
      setError('Please enter a city name');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const encodedCity = encodeURIComponent(city);
      const response = await axios.get(`${API_URL}${encodedCity}&appid=${API_KEY}`);
      if (response.data.cod !== 200) {
        throw new Error(response.data.message || 'City not found');
      }
      setWeather(response.data);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch weather');
      setWeather(null);
    } finally {
      setLoading(false);
    }
  };

  const fetchLocationWeather = async () => {
    setLoading(true);
    setError('');
    try {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        throw new Error('Permission to access location was denied');
      }
      let location = await Location.getCurrentPositionAsync({});
      const response = await axios.get(
        `https://api.openweathermap.org/data/2.5/weather?lat=${location.coords.latitude}&lon=${location.coords.longitude}&units=metric&appid=${API_KEY}`
      );
      setWeather(response.data);
    } catch (err: any) {
      setError(err.message || 'Failed to get location weather');
      setWeather(null);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchWeather();
    setRefreshing(false);
  };

  return (
    <LinearGradient colors={getBackground(weather?.weather[0]?.main ?? 'Clear')} style={StyleSheet.absoluteFill}>
      <ScrollView
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#4285F4" />}
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        <Animated.View entering={FadeIn.duration(800)}>
          <Animated.View entering={FadeInUp.duration(800)}>
            <TextInput
              style={styles.input}
              placeholder="Enter city name (e.g., London)"
              value={city}
              onChangeText={setCity}
              onSubmitEditing={fetchWeather}
            />
          </Animated.View>

          {error ? <Animated.Text style={styles.error} entering={FadeIn}>{error}</Animated.Text> : null}

          <Animated.View style={styles.buttonContainer} entering={FadeInUp.delay(300)}>
            <Button
              title="Search City"
              onPress={fetchWeather}
              loading={loading}
              buttonStyle={[styles.button, { backgroundColor: '#4285F4' }]}
              containerStyle={styles.buttonWrapper}
            />
            <Button
              title="My Location"
              onPress={fetchLocationWeather}
              loading={loading}
              buttonStyle={[styles.button, { backgroundColor: '#34A853' }]}
              containerStyle={styles.buttonWrapper}
            />
          </Animated.View>

          <Animated.View entering={FadeInUp.delay(500)}>
            <Button
              title={`Switch to ${unit === 'celsius' ? 'Fahrenheit' : 'Celsius'}`}
              onPress={toggleUnit}
              buttonStyle={styles.unitButton}
            />
          </Animated.View>

          {loading ? (
            <Animated.View style={styles.skeleton} entering={FadeIn}>
              <ActivityIndicator size="large" color="#4285F4" />
              <Text style={styles.loadingText}>Fetching weather data...</Text>
            </Animated.View>
          ) : weather ? (
            <Animated.View style={styles.weatherContainer} entering={FadeInUp}>
              <FontAwesome
                name={getWeatherIcon(weather.weather[0].main)}
                size={60}
                color="#FF9500"
                style={styles.weatherIcon}
              />
              <Text style={styles.city}>{weather.name}</Text>
              <Text style={styles.temp}>
                {Math.round(convertTemp(weather.main.temp))}°{unit === 'celsius' ? 'C' : 'F'}
              </Text>
              <Text style={styles.condition}>
                {weather.weather[0].description.charAt(0).toUpperCase() +
                  weather.weather[0].description.slice(1)}
              </Text>

              <View style={styles.detailsContainer}>
                {[
                  { icon: 'thermometer-half', text: `Feels like: ${Math.round(convertTemp(weather.main.feels_like))}°${unit === 'celsius' ? 'C' : 'F'}` },
                  { icon: 'tint', text: `Humidity: ${weather.main.humidity}%` },
                  { icon: 'location-arrow', text: `Wind: ${weather.wind.speed} m/s` },
                  weather.clouds && { icon: 'cloud', text: `Clouds: ${weather.clouds.all}%` },
                  { icon: 'eye', text: `Visibility: ${(weather.visibility / 1000).toFixed(1)} km` },
                  { icon: 'sun-o', text: `Sunrise: ${new Date(weather.sys.sunrise * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` },
                  { icon: 'moon-o', text: `Sunset: ${new Date(weather.sys.sunset * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` },
                ].filter(Boolean).map((item, index) =>
  item ? (
    <Animated.View key={index} style={styles.detailCard} entering={FadeInUp.delay(200 * index)}>
      <FontAwesome name={item.icon as any} size={20} color="#555" />
      <Text style={styles.detailText}>{item.text}</Text>
    </Animated.View>
  ) : null
)}

              </View>
            </Animated.View>
          ) : (
            <Animated.View style={styles.placeholder} entering={FadeIn}>
              <FontAwesome name="cloud" size={80} color="#E0E0E0" />
              <Text style={styles.placeholderText}>Search or use your location</Text>
            </Animated.View>
          )}
        </Animated.View>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, paddingBottom: 60 },
  input: {
    height: 50, borderColor: '#DDD', borderWidth: 1, marginBottom: 15,
    paddingHorizontal: 15, borderRadius: 10, backgroundColor: '#FFF', fontSize: 16,
  },
  buttonContainer: {
    flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20,
  },
  buttonWrapper: { flex: 1, marginHorizontal: 5 },
  button: { borderRadius: 8, paddingVertical: 12 },
  unitButton: { backgroundColor: '#9E9E9E', marginTop: 10 },
  weatherContainer: {
    backgroundColor: '#FFF', borderRadius: 15, padding: 20, alignItems: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 3,
  },
  weatherIcon: { marginBottom: 10 },
  city: { fontSize: 24, fontWeight: 'bold', color: '#333', marginBottom: 5 },
  temp: { fontSize: 48, fontWeight: '300', color: '#333', marginVertical: 5 },
  condition: { fontSize: 18, color: '#666', marginBottom: 15, textTransform: 'capitalize' },
  detailsContainer: { width: '100%', marginTop: 10 },
  detailCard: {
    flexDirection: 'row', alignItems: 'center', paddingVertical: 6,
    borderBottomWidth: 1, borderBottomColor: '#EEE',
  },
  detailText: { marginLeft: 10, fontSize: 14, color: '#555' },
  error: { color: '#EA4335', marginBottom: 15, textAlign: 'center' },
  skeleton: { height: 300, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 10, color: '#888' },
  placeholder: { flex: 1, justifyContent: 'center', alignItems: 'center', opacity: 0.5 },
  placeholderText: { marginTop: 15, fontSize: 18, color: '#AAA' },
});
