// Файл: src/services/DatabaseService.js

class DatabaseService {
  constructor() {
    this.baseUrl = 'http://127.0.0.1:8000/locations/'; // URL вашего бэкенда
  }

  // Получить коэффициенты для конкретных дорог
  async getRoadCoefficients(roadIds) {
    try {
      const response = await fetch(`${this.baseUrl}/coefficients`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          roadIds: roadIds // массив идентификаторов дорог
        })
      });

      // Проверяем статус ответа
      if (!response.ok) {
        throw new Error(`Ошибка: ${response.status}`);
      }

      // Парсим ответ как JSON
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Ошибка получения коэффициентов:', error);
      return null;
    }
  }

  // Получить все коэффициенты
  async getAllCoefficients() {
    try {
      const response = await fetch(`${this.baseUrl}/coefficients/all`);
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Ошибка получения всех коэффициентов:', error);
      return {};
    }
  }

  // Получить структуру графа (если она хранится в БД)
  async getGraphStructure() {
    try {
      const response = await fetch(`${this.baseUrl}/graph`);
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Ошибка получения структуры графа:', error);
      return null;
    }
  }
}

export default new DatabaseService();


// import React, { useState, useEffect } from 'react';

// function Locations() {
//   const [locations, setLocations] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);

//   useEffect(() => {
//     // Отправляем GET-запрос к нашей ручке
//     fetch('http://127.0.0.1:8000/locations/')
//       .then(response => {
//         if (!response.ok) {
//           throw new Error('Сеть ответила с ошибкой');
//         }
//         return response.json(); // Парсим JSON-ответ
//       })
//       .then(data => {
//         setLocations(data.locations); // Забираем locations из ответа
//         setLoading(false);
//       })
//       .catch(error => {
//         setError(error.message);
//         setLoading(false);
//       });
//   }, []); // Пустой массив = выполнится один раз при загрузке

//   if (loading) return <div>Загрузка...</div>;
//   if (error) return <div>Ошибка: {error}</div>;

//   return (
//     <div>
//       <h2>Список мест</h2>
//       <ul>
//         {locations.map(location => (
//           <li key={location.id}>
//             {location.name} — {location.address}
//           </li>
//         ))}
//       </ul>
//     </div>
//   );
// }

// export default Locations;