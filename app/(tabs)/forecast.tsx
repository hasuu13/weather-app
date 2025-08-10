import { FontAwesome } from '@expo/vector-icons';
import axios from 'axios';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    RefreshControl,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useCity } from '../context/CityContext';
import { useUnit } from '../context/UnitContext';

interface ForecastItem {
  dt_txt: string;
  main: {
    temp: number;
  };
  weather: {
    main: string;
  }[];
}

interface ForecastData {
  list: ForecastItem[];
}

const API_KEY = '63eff362cebdc55a7fd249bac434e38f';

const getWeatherIcon = (condition: string) => {
  switch (condition) {
    case 'Clear': return 'sun-o';
    case 'Rain': return 'tint';
    case 'Clouds': return 'cloud';
    case 'Thunderstorm': return 'bolt';
    case 'Snow': return 'snowflake-o';
    case 'Mist':
    case 'Smoke':
    case 'Haze':
    case 'Dust':
    case 'Fog':
    case 'Sand':
    case 'Ash':
    case 'Squall':
    case 'Tornado':
      return 'align-justify';
    default: return 'question';
  }
};

import { ColorValue } from 'react-native';

const getBackground = (condition: string): [ColorValue, ColorValue] => {
  switch (condition) {
    case 'Clear':
      return ['#fceabb', '#f8b500'];
    case 'Clouds':
      return ['#d7d2cc', '#304352'];
    case 'Rain':
      return ['#4e54c8', '#8f94fb'];
    case 'Thunderstorm':
      return ['#373B44', '#4286f4'];
    case 'Snow':
      return ['#e6dada', '#274046'];
    default:
      return ['#bdc3c7', '#2c3e50'];
  }
};

export default function ForecastScreen() {
  const [forecast, setForecast] = useState<ForecastData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { city } = useCity();
  const { unit, convertTemp } = useUnit();

  const fetchForecast = async () => {
    if (!city) return;

    try {
      setLoading(true);
      const response = await axios.get<ForecastData>(
        `https://api.openweathermap.org/data/2.5/forecast?q=${city}&units=metric&appid=${API_KEY}`
      );
      setForecast(response.data);
    } catch (err) {
      console.error('Error fetching forecast:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchForecast();
  }, [city]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchForecast();
  };

  if (!city) {
    return (
      <View style={styles.center}>
        <Text style={styles.message}>Search for a city in Weather tab</Text>
      </View>
    );
  }

  if (!forecast && loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#1E90FF" />
      </View>
    );
  }

  return (
    <LinearGradient
      colors={getBackground(forecast?.list[0]?.weather[0].main || 'Clear')}
      style={StyleSheet.absoluteFill}
    >
      <View style={[styles.container]}>
        <Animated.Text entering={FadeInDown} style={styles.heading}>
          5-Day Forecast for {city}
        </Animated.Text>

        <FlatList
          data={forecast?.list.slice(0, 10) || []}
          keyExtractor={(_, index) => index.toString()}
          renderItem={({ item }) => (
            <Animated.View entering={FadeInDown.delay(100)} style={styles.item}>
              <Text style={styles.date}>{item.dt_txt}</Text>
              <View style={styles.row}>
                <FontAwesome
                  name={getWeatherIcon(item.weather[0].main)}
                  size={24}
                  color="#1E90FF"
                  style={{ marginRight: 10 }}
                />
                <Text style={styles.temp}>
                  {Math.round(convertTemp(item.main.temp))}°{unit === 'celsius' ? 'C' : 'F'}
                </Text>
                <Text style={styles.condition}> | {item.weather[0].main}</Text>
              </View>
            </Animated.View>
          )}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          contentContainerStyle={{ paddingBottom: 20 }}
        />
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: 'transparent',
  },
  heading: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#fff',
    alignSelf: 'center',
  },
  item: {
    backgroundColor: 'rgba(255,255,255,0.8)',
    marginBottom: 12,
    padding: 12,
    borderRadius: 10,
    elevation: 2,
  },
  date: {
    fontSize: 16,
    fontWeight: '500',
    color: '#555',
    marginBottom: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  temp: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  condition: {
    fontSize: 16,
    color: '#666',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  message: {
    fontSize: 18,
    color: '#666',
    textAlign: 'center',
    padding: 20,
  },
});
