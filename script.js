
        let unit = 'C';
        let cache = null; // last raw API response

        const WMO = {
            0: { label: 'Clear sky', icon: '☀️', theme: 'clear' },
            1: { label: 'Mainly clear', icon: '🌤️', theme: 'clear' },
            2: { label: 'Partly cloudy', icon: '⛅', theme: 'cloud' },
            3: { label: 'Overcast', icon: '☁️', theme: 'cloud' },
            45: { label: 'Foggy', icon: '🌫️', theme: 'cloud' },
            48: { label: 'Icy fog', icon: '🌫️', theme: 'cloud' },
            51: { label: 'Light drizzle', icon: '🌦️', theme: 'rain' },
            53: { label: 'Drizzle', icon: '🌦️', theme: 'rain' },
            55: { label: 'Heavy drizzle', icon: '🌦️', theme: 'rain' },
            61: { label: 'Light rain', icon: '🌧️', theme: 'rain' },
            63: { label: 'Rain', icon: '🌧️', theme: 'rain' },
            65: { label: 'Heavy rain', icon: '🌧️', theme: 'rain' },
            71: { label: 'Light snow', icon: '🌨️', theme: 'snow' },
            73: { label: 'Snow', icon: '❄️', theme: 'snow' },
            75: { label: 'Heavy snow', icon: '❄️', theme: 'snow' },
            77: { label: 'Snow grains', icon: '🌨️', theme: 'snow' },
            80: { label: 'Rain showers', icon: '🌧️', theme: 'rain' },
            81: { label: 'Rain showers', icon: '🌧️', theme: 'rain' },
            82: { label: 'Heavy showers', icon: '⛈️', theme: 'storm' },
            85: { label: 'Snow showers', icon: '🌨️', theme: 'snow' },
            86: { label: 'Heavy snow showers', icon: '🌨️', theme: 'snow' },
            95: { label: 'Thunderstorm', icon: '⛈️', theme: 'storm' },
            96: { label: 'Thunderstorm+hail', icon: '⛈️', theme: 'storm' },
            99: { label: 'Severe storm+hail', icon: '⛈️', theme: 'storm' },
        };

        function wmo(code)
        {
            return WMO[code] || { label: 'Unknown', icon: '🌡️', theme: 'clear' };
        }

        const THEMES = {
            clear: { a: '#1a2c45', b: '#c27c3b' },
            cloud: { a: '#1e2e3e', b: '#445566' },
            rain: { a: '#0d1b2e', b: '#1a3a5f' },
            snow: { a: '#1e2e40', b: '#4a7a8a' },
            storm: { a: '#120820', b: '#0d1b2e' },
        };

        function applyTheme(name)
        {
            const t = THEMES[name] || THEMES.clear;
            document.documentElement.style.setProperty('--bg-a', t.a);
            document.documentElement.style.setProperty('--bg-b', t.b);
        }

        function toF(c) { return Math.round(c * 9 / 5 + 32); }
        function fmt(c) { return unit === 'C' ? Math.round(c) : toF(c); }
        function sym() { return unit === 'C' ? '°C' : '°F'; }

        function setUnit(u)
        {
            unit = u;
            document.getElementById('btnC').className = 'unit-btn' + (u === 'C' ? ' on' : '');
            document.getElementById('btnF').className = 'unit-btn' + (u === 'F' ? ' on' : '');
            if (cache) render(cache);
        }

        const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        function dayName(dateStr, idx)
        {
            if (idx === 0) return 'Today';
            const d = new Date(dateStr + 'T00:00:00');
            return DAYS[d.getDay()];
        }

        function niceDate()
        {
            return new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
        }

        async function go()
        {
            const q = document.getElementById('q').value.trim();
            if (!q) return;

            show(`<div class="spinner"></div>`);

            try
            {
                // 1. Geocode
                const geoRes = await fetch(
                    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=1&language=en&format=json`
                );
                const geo = await geoRes.json();
                if (!geo.results || geo.results.length === 0)
                {
                    show(errBox('City not found', 'Try a different spelling or check the city name.'));
                    return;
                }
                const { latitude, longitude, name, country } = geo.results[0];

                // 2. Weather
                const wxRes = await fetch(
                    `https://api.open-meteo.com/v1/forecast` +
                    `?latitude=${latitude}&longitude=${longitude}` +
                    `&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code` +
                    `&daily=weather_code,temperature_2m_max,temperature_2m_min` +
                    `&timezone=auto&wind_speed_unit=kmh`
                );
                const wx = await wxRes.json();
                cache = { wx, name, country };
                render(cache);
            } catch (e)
            {
                show(errBox('Connection error', 'Check your internet connection and try again.'));
            }
        }

        function render({ wx, name, country })
        {
            const cur = wx.current;
            const daily = wx.daily;

            const code = cur.weather_code;
            const info = wmo(code);
            applyTheme(info.theme);

            const temp = fmt(cur.temperature_2m);
            const feels = fmt(cur.apparent_temperature);
            const humidity = Math.round(cur.relative_humidity_2m);
            const wind = Math.round(cur.wind_speed_10m);

            let fcHTML = '';
            const len = Math.min(daily.time.length, 7);
            for (let i = 0; i < len; i++)
            {
                const d = wmo(daily.weather_code[i]);
                const hi = fmt(daily.temperature_2m_max[i]);
                const lo = fmt(daily.temperature_2m_min[i]);
                fcHTML += `
      <div class="fc-row">
        <span class="fc-day">${dayName(daily.time[i], i)}</span>
        <span class="fc-ico">${d.icon}</span>
        <div class="fc-temps">
          <span class="fc-hi">${hi}${sym()}</span>
          <span class="fc-lo">${lo}${sym()}</span>
        </div>
      </div>`;
            }

            show(`
    <div class="hero">
      <div class="city-tag">${name}, ${country}</div>
      <div class="date-tag">${niceDate()}</div>
      <span class="wx-icon">${info.icon}</span>
      <div class="temp-num">${temp}<span class="temp-unit">${sym()}</span></div>
      <div class="wx-label">${info.label}</div>
    </div>

    <div class="stats">
      <div class="stat-card">
        <span class="stat-ico">🌡️</span>
        <div class="stat-val">${feels}${sym()}</div>
        <div class="stat-key">Feels like</div>
      </div>
      <div class="stat-card">
        <span class="stat-ico">💧</span>
        <div class="stat-val">${humidity}%</div>
        <div class="stat-key">Humidity</div>
      </div>
      <div class="stat-card">
        <span class="stat-ico">💨</span>
        <div class="stat-val">${wind} km/h</div>
        <div class="stat-key">Wind</div>
      </div>
    </div>

    <div class="section-title">7-day forecast</div>
    <div class="forecast-list">${fcHTML}</div>
  `);
        }

        function show(html) { document.getElementById('out').innerHTML = html; }

        function errBox(title, msg)
        {
            return `<div class="state-msg">
    <div class="big">⚠️</div>
    <p><strong>${title}</strong><br>${msg}</p>
  </div>`;
}
        
        document.getElementById('q').addEventListener('keydown', e =>
        {
            if (e.key === 'Enter') go();
        });
