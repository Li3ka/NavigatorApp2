import React, { useState, useEffect } from 'react';

function TestBackendConnection() {
  const [testResult, setTestResult] = useState(null);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);


  const BACKEND_URL = 'http://127.0.0.1:8000/';

  // Тест 1: Получение всех коэффициентов
  const testGetAllCoefficients = async () => {
    setIsLoading(true);
    setError(null);
    setTestResult(null);

    try {
      console.log('🧪 Тест 1: Получение всех коэффициентов...');
      console.log('URL:', `${BACKEND_URL}/locations`);

      const response = await fetch(`${BACKEND_URL}/locations`);
      
      console.log('Статус ответа:', response.status);
      console.log('Заголовки ответа:', response.headers);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      console.log('✅ Данные получены:', data);
      console.log('Тип данных:', typeof data);
      console.log('Количество записей:', Object.keys(data).length);

      setTestResult({
        test: 'getAllCoefficients',
        data: data,
        success: true
      });

    } catch (err) {
      console.error('Ошибка:', err);
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  //Тест 2: Получение  дорог
  const testGetRoadCoefficients = async () => {
    setIsLoading(true);
    setError(null);
    setTestResult(null);

    // Пример идентификаторов дорог 
    const testRoadIds = ['road_1_2', 'road_2_3', 'road_5_10'];

    try {
      console.log('🧪 Тест 2:  дороги:', testRoadIds);
      console.log('URL:', `${BACKEND_URL}/get_roads`);

      const response = await fetch(`${BACKEND_URL}/get_roads`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          roadIds: testRoadIds
        })
      });

      console.log('Статус ответа:', response.status);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      console.log('✅ Данные получены:', data);
      console.log('Запрошенные дороги:', testRoadIds);
      console.log('Полученные коэффициенты:', Object.keys(data));

      setTestResult({
        test: 'getRoadCoefficients',
        data: data,
        requested: testRoadIds,
        success: true
      });

    } catch (err) {
      console.error('❌ Ошибка:', err);
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };
// const testGetRoadCoefficients = async () => {
//     setIsLoading(true);
//     setError(null);
//     setTestResult(null);

//     const testRoadIds = ['road_1_2', 'road_2_3', 'road_5_10'];

//     try {
//       console.log('🧪 Тест 2: дороги:', testRoadIds);
//       console.log('URL:', `${BACKEND_URL}/get_roads`);

//       // ШАГ 1: Сначала получаем CSRF токен
//       console.log('Получаем CSRF токен...');
//       const csrfResponse = await fetch(`${BACKEND_URL}/csrf/`, {
//         method: 'GET',
//         credentials: 'include'
//       });

//       if (!csrfResponse.ok) {
//         throw new Error('Не удалось получить CSRF токен');
//       }

//       // ШАГ 2: Получаем токен из куки
//       const getCsrfToken = () => {
//         const cookies = document.cookie.split(';');
//         for (let cookie of cookies) {
//           const [name, value] = cookie.trim().split('=');
//           if (name === 'csrftoken') {
//             return value;
//           }
//         }
//         return null;
//       };

//       const csrfToken = getCsrfToken();
//       console.log('CSRF Token получен:', csrfToken ? '✅' : '❌');

//       if (!csrfToken) {
//         throw new Error('CSRF токен не найден в куках');
//       }

//       // ШАГ 3: Отправляем POST запрос с токеном
//       const response = await fetch(`${BACKEND_URL}/get_roads`, {
//         method: 'GET',
//         credentials: 'include',
//         headers: {
//           'Content-Type': 'application/json',
//           'X-CSRFToken': csrfToken  // ВАЖНО: добавляем токен
//         },
//         body: JSON.stringify({
//           roadIds: testRoadIds
//         })
//       });

//       console.log('Статус ответа:', response.status);

//       if (!response.ok) {
//         if (response.status === 403) {
//           throw new Error('CSRF ошибка: токен не принят');
//         }
//         throw new Error(`HTTP error! status: ${response.status}`);
//       }

//       const data = await response.json();
      
//       console.log('✅ Данные получены:', data);
//       console.log('Запрошенные дороги:', testRoadIds);

//       setTestResult({
//         test: 'getRoadCoefficients',
//         data: data,
//         requested: testRoadIds,
//         success: true
//       });

//     } catch (err) {
//       console.error('❌ Ошибка:', err);
//       setError(err.message);
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   // Тест 3: Проверка структуры графа (если есть такой эндпоинт)
//   const testGetGraphStructure = async () => {
//     setIsLoading(true);
//     setError(null);
//     setTestResult(null);

//     try {
//       console.log('🧪 Тест 3: Загруженность');
//       console.log('URL:', `${BACKEND_URL}/get_con_types`);

//       const response = await fetch(`${BACKEND_URL}/get_con_types`);
      
//       console.log('Статус ответа:', response.status);

//       if (!response.ok) {
//         throw new Error(`HTTP error! status: ${response.status}`);
//       }

//       const data = await response.json();
      
//       console.log('✅ Структура графа получена:', data);
      
//       if (data.vertices) {
//         console.log('Количество вершин:', data.vertices.length);
//         console.log('Пример вершины:', data.vertices[0]);
//       }
      
//       if (data.edges) {
//         console.log('Количество рёбер:', data.edges.length);
//         console.log('Пример ребра:', data.edges[0]);
//       }

//       setTestResult({
//         test: 'getGraphStructure',
//         data: data,
//         success: true
//       });

//     } catch (err) {
//       console.error('❌ Ошибка:', err);
//       setError(err.message);
//     } finally {
//       setIsLoading(false);
//     }
//   };

  return (
    <div style={{ padding: '20px', border: '2px solid #3498db', borderRadius: '10px', margin: '20px' }}>
      <h2>🧪 Тест подключения к бэкенду</h2>
      
      <div style={{ marginBottom: '15px' }}>
        <strong>Базовый URL:</strong> {BACKEND_URL}
      </div>

      <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
        <button 
          onClick={testGetAllCoefficients}
          disabled={isLoading}
          style={{ 
            padding: '10px 20px', 
            backgroundColor: '#3498db', 
            color: 'white', 
            border: 'none',
            borderRadius: '5px',
            cursor: isLoading ? 'not-allowed' : 'pointer'
          }}
        >
          {isLoading ? '⏳ Загрузка...' : 'Тест 1: Все коэффициенты'}
        </button>

        <button 
          onClick={testGetRoadCoefficients}
          disabled={isLoading}
          style={{ 
            padding: '10px 20px', 
            backgroundColor: '#2ecc71', 
            color: 'white', 
            border: 'none',
            borderRadius: '5px',
            cursor: isLoading ? 'not-allowed' : 'pointer'
          }}
        >
          {isLoading ? '⏳ Загрузка...' : 'Тест 2: Конкретные дороги'}
        </button>

        <button 
          //onClick={testGetGraphStructure}
          disabled={isLoading}
          style={{ 
            padding: '10px 20px', 
            backgroundColor: '#9b59b6', 
            color: 'white', 
            border: 'none',
            borderRadius: '5px',
            cursor: isLoading ? 'not-allowed' : 'pointer'
          }}
        >
          {isLoading ? '⏳ Загрузка...' : 'Тест 3: Структура графа'}
        </button>
      </div>

      {error && (
        <div style={{ 
          padding: '15px', 
          backgroundColor: '#e74c3c', 
          color: 'white', 
          borderRadius: '5px',
          marginBottom: '15px'
        }}>
          <strong>❌ Ошибка:</strong> {error}
        </div>
      )}

      {testResult && (
        <div style={{ 
          padding: '15px', 
          backgroundColor: '#2ecc71', 
          color: 'white', 
          borderRadius: '5px'
        }}>
          <strong>✅ Тест успешен:</strong> {testResult.test}
          
          <div style={{ marginTop: '10px', backgroundColor: '#27ae60', padding: '10px', borderRadius: '5px' }}>
            <strong>Данные:</strong>
            <pre style={{ 
              backgroundColor: '#1e8449', 
              padding: '10px', 
              borderRadius: '3px',
              overflow: 'auto',
              maxHeight: '300px',
              fontSize: '12px'
            }}>
              {JSON.stringify(testResult.data, null, 2)}
            </pre>
          </div>
        </div>
      )}

      <div style={{ marginTop: '20px', padding: '15px', backgroundColor: '#f8f9fa', borderRadius: '5px' }}>
        <h3>📝 Инструкция:</h3>
        <ol>
          <li>Откройте консоль браузера (F12 → Console)</li>
          <li>Нажмите на кнопку теста</li>
          <li>Проверьте вывод в консоли</li>
          <li>Если данные приходят — всё работает!</li>
        </ol>
      </div>
    </div>
  );
}

export default TestBackendConnection;