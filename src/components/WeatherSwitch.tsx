import { skies, type Weather } from '../scene/weather'
import { Icon } from './PixelIcon'

export interface WeatherControl {
  weather: Weather
  changeWeather: (weather: Weather) => void
}

export function WeatherSwitch({
  weather,
  changeWeather,
  compact = false,
}: WeatherControl & { compact?: boolean }) {
  return (
    <div
      role="group"
      aria-label={compact ? '河谷天气' : '明信片天气'}
      className={'weather-switch glass' + (compact ? ' compact' : '')}
    >
      <span
        aria-hidden="true"
        className="weather-glider"
        style={{ transform: 'translateX(' + 100 * skies.findIndex((s) => s.key === weather) + '%)' }}
      />
      {skies.map(({ key, label }) => (
        <button
          key={key}
          type="button"
          aria-pressed={key === weather}
          title={label}
          aria-label={label}
          onClick={() => changeWeather(key)}
        >
          <Icon name={key} size={20} />
          <span>{label}</span>
        </button>
      ))}
    </div>
  )
}
