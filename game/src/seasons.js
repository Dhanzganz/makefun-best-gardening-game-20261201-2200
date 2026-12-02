// Seasons, calendar and weather for Sunpatch Hollow.
// One job: which day it is, what the sky does, and which crop the season rewards.
// A year is four seasons of seven days. The 7th day of each season is the
// Harvest Festival: the season's star crop sells for double that day.
import { DAYS_PER_SEASON, SEASON_COUNT } from './config.js';

export const SEASONS = [
  { id: 'spring', name: 'Spring', color: '#8fce6e', star: 'lettuce', starName: 'Moon Lettuce' },
  { id: 'summer', name: 'Summer', color: '#f2b705', star: 'tomato', starName: 'Sun Tomato' },
  { id: 'autumn', name: 'Autumn', color: '#e07840', star: 'pumpkin', starName: 'Hollow Pumpkin' },
  { id: 'winter', name: 'Winter', color: '#7fb3d5', star: 'starberry', starName: 'Starberry' },
];

export const WEATHERS = {
  sunny: { id: 'sunny', label: 'Sunny', icon: '☀', growth: 1.0 },
  cloudy: { id: 'cloudy', label: 'Cloudy', icon: '☁', growth: 0.85 },
  rainy: { id: 'rainy', label: 'Rainy', icon: '☂', growth: 1.0 },
};

/** Day numbers start at 1. Season index 0..3, day-in-season 1..7. */
export function seasonOf(day) {
  return SEASONS[Math.floor((day - 1) / DAYS_PER_SEASON) % SEASON_COUNT];
}

export function dayInSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

export function isFestivalDay(day) {
  return dayInSeason(day) === DAYS_PER_SEASON;
}

/** Absolute day of the year (1..28) for a season index + day-in-season. */
export function yearDay(seasonIndex, dayIn) {
  return seasonIndex * DAYS_PER_SEASON + dayIn;
}

export function totalDaysInYear() {
  return DAYS_PER_SEASON * SEASON_COUNT;
}

/** Roll tomorrow's weather from a random function returning [0,1). */
export function rollWeather(rand) {
  const r = rand();
  if (r < 0.58) return 'sunny';
  if (r < 0.83) return 'cloudy';
  return 'rainy';
}

/** Short label for the calendar cell of an absolute day. */
export function calendarLabel(day) {
  return `${seasonOf(day).name.slice(0, 3)} ${dayInSeason(day)}`;
}
