import { useState, useEffect } from 'react';
import './App.css'; // You can keep the import even if it's empty

function App() {
  const [cityInput, setCityInput] = useState('');
  const [city, setCity] = useState('Seoul');
  const [currentWeather, setCurrentWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const API_KEY = import.meta.env.VITE_WEATHER_API_KEY;

  const fetchWeather = async (searchCity) => {
    if (!API_KEY || API_KEY === '여기에_발급받은_키를_넣어줘') {
      setError('올바른 API 키가 설정되지 않았습니다. .env 파일을 확인해 주세요.');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      // 1. 현재 날씨 데이터 가져오기
      const weatherRes = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${searchCity}&appid=${API_KEY}&units=metric&lang=kr`
      );
      if (!weatherRes.ok) {
        throw new Error('도시를 찾을 수 없거나 데이터를 가져오는데 실패했습니다.');
      }
      const weatherData = await weatherRes.json();
      setCurrentWeather(weatherData);

      // 2. 5일 예보 데이터 가져오기 (3시간 간격 데이터 중 매일 정오(12시) 혹은 자정 데이터 필터링)
      const forecastRes = await fetch(
        `https://api.openweathermap.org/data/2.5/forecast?q=${searchCity}&appid=${API_KEY}&units=metric&lang=kr`
      );
      if (!forecastRes.ok) {
        throw new Error('예보 데이터를 가져오는데 실패했습니다.');
      }
      const forecastData = await forecastRes.json();
      
      // 매일 12:00:00에 해당하는 데이터만 필터링
      let getDailyForecast = forecastData.list.filter(item => 
        item.dt_txt.includes('12:00:00')
      );

      // 만약 12시 데이터가 없다면 어떻게 될까? 보통 3시간 간격이라 매일 12시는 존재함.
      setForecast(getDailyForecast.slice(0, 5));
      setCity(searchCity);
    } catch (err) {
      setError(err.message);
      setCurrentWeather(null);
      setForecast([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWeather(city);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (cityInput.trim() !== '') {
      fetchWeather(cityInput.trim());
      setCityInput('');
    }
  };

  const getIconUrl = (iconCode) => `https://openweathermap.org/img/wn/${iconCode}@4x.png`;

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-200 to-blue-400 p-6 flex flex-col items-center py-12 font-sans text-gray-800">
      <div className="w-full max-w-4xl">
        {/* 헤더 및 검색창 */}
        <div className="bg-white/30 backdrop-blur-md rounded-3xl p-6 mb-8 shadow-xl border border-white/20 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <span className="text-4xl">🌤️</span>
            <h1 className="text-2xl font-black text-sky-900 tracking-tight">WeatherDash</h1>
          </div>
          <form onSubmit={handleSearch} className="flex w-full md:w-auto shadow-sm rounded-full overflow-hidden border border-white/30 focus-within:ring-2 focus-within:ring-sky-400 transition-all">
            <input 
              type="text" 
              placeholder="도시명을 입력하세요 (예: Seoul, London)" 
              value={cityInput}
              onChange={(e) => setCityInput(e.target.value)}
              className="px-6 py-3 bg-white/70 border-none focus:outline-none w-full md:w-80 text-gray-700 font-medium placeholder-gray-400"
            />
            <button 
              type="submit" 
              className="px-8 py-3 bg-sky-600 hover:bg-sky-700 text-white font-bold transition-colors duration-200"
            >
              검색
            </button>
          </form>
        </div>

        {/* 로딩 표시 */}
        {loading && (
          <div className="flex flex-col justify-center items-center py-24 space-y-4">
            <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-sky-800"></div>
            <p className="text-sky-800 font-bold animate-pulse">날씨 정보를 불러오는 중...</p>
          </div>
        )}

        {/* 에러 표시 */}
        {error && !loading && (
          <div className="bg-red-100/90 backdrop-blur-md border-l-4 border-red-500 text-red-800 p-6 rounded-xl shadow-lg">
            <p className="font-extrabold text-lg mb-1">오류 발생!</p>
            <p className="font-medium">{error}</p>
          </div>
        )}

        {/* 메인 날씨 콘텐츠 */}
        {!loading && !error && currentWeather && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* 현재 날씨 카드 */}
            <div className="bg-white/40 backdrop-blur-xl rounded-[2.5rem] p-8 md:p-12 shadow-2xl border border-white/40 relative overflow-hidden">
              {/* 장식용 아이콘 실루엣 배경 */}
              <div className="absolute -top-16 -right-16 opacity-10 pointer-events-none">
                <img src={getIconUrl(currentWeather.weather[0].icon)} alt="bg cover" className="w-[400px] h-[400px] object-cover mix-blend-overlay" />
              </div>
              
              <div className="relative z-10 flex flex-col md:flex-row justify-between items-center gap-10">
                <div className="text-center md:text-left">
                  <p className="text-sky-800 font-bold tracking-widest uppercase text-sm mb-2">{currentWeather.sys.country}</p>
                  <h2 className="text-5xl md:text-6xl font-black text-sky-950 mb-3">{currentWeather.name}</h2>
                  <p className="text-xl md:text-2xl text-sky-900 capitalize font-semibold mb-6">
                    {currentWeather.weather[0].description}
                  </p>
                  <p className="text-7xl md:text-8xl font-medium text-gray-900 tracking-tighter">
                    {Math.round(currentWeather.main.temp)}<span className="text-5xl md:text-6xl font-light align-top">&deg;C</span>
                  </p>
                  
                  <div className="flex gap-4 mt-6 justify-center md:justify-start text-sky-900 font-medium">
                    <span className="bg-white/30 px-3 py-1 rounded-full text-sm">
                      최고: {Math.round(currentWeather.main.temp_max)}&deg;
                    </span>
                    <span className="bg-white/30 px-3 py-1 rounded-full text-sm">
                      최저: {Math.round(currentWeather.main.temp_min)}&deg;
                    </span>
                  </div>
                </div>
                
                <div className="flex flex-col items-center bg-white/20 p-8 rounded-3xl shadow-inner border border-white/30 backdrop-blur-sm">
                  <img 
                    src={`https://openweathermap.org/img/wn/${currentWeather.weather[0].icon}@4x.png`} 
                    alt={currentWeather.weather[0].description} 
                    className="w-40 h-40 drop-shadow-2xl mb-4 hover:scale-110 transition-transform duration-300"
                  />
                  <div className="flex gap-8 bg-white/80 px-8 py-4 rounded-2xl shadow-md w-full justify-center">
                    <div className="text-center">
                      <p className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-1">습도</p>
                      <p className="text-2xl font-black text-sky-900">{currentWeather.main.humidity}%</p>
                    </div>
                    <div className="w-px bg-gray-200"></div>
                    <div className="text-center">
                      <p className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-1">풍속</p>
                      <p className="text-2xl font-black text-sky-900">{currentWeather.wind.speed}<span className="text-sm font-medium">m/s</span></p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 5일 예보 */}
            {forecast.length > 0 && (
              <div>
                <h3 className="text-2xl font-black text-sky-900 mb-6 pl-2">5-Day Forecast</h3>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4 md:gap-5">
                  {forecast.map((item, index) => {
                    const date = new Date(item.dt * 1000);
                    const dayName = date.toLocaleDateString('ko-KR', { weekday: 'short' });
                    const dateStr = `${date.getMonth() + 1}/${date.getDate()}`;
                    
                    return (
                      <div key={index} className="bg-white/30 backdrop-blur-xl border border-white/40 rounded-3xl p-5 flex flex-col items-center shadow-lg hover:shadow-2xl hover:bg-white/40 transition-all duration-300 transform hover:-translate-y-2">
                        <p className="font-black text-lg text-sky-950">{dayName}</p>
                        <p className="text-sm font-semibold text-sky-800/70 mb-2">{dateStr}</p>
                        <div className="bg-white/40 rounded-full p-2 my-2 shadow-inner">
                          <img 
                            src={`https://openweathermap.org/img/wn/${item.weather[0].icon}@2x.png`} 
                            alt="forecast icon" 
                            className="w-16 h-16 drop-shadow-md"
                          />
                        </div>
                        <p className="text-3xl font-bold text-gray-800 mt-2">{Math.round(item.main.temp)}&deg;</p>
                        <p className="text-xs text-center text-sky-900 font-semibold mt-2 bg-white/40 px-2 py-1 rounded-full w-full truncate">
                          {item.weather[0].description}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
