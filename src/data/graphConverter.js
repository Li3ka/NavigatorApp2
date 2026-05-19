export const convertGraphData = (locationsData, weightsData) => {
  // 1. Найдем минимальные и максимальные координаты
  const latitudes = locationsData.locations.map(loc => loc.latitude);
  const longitudes = locationsData.locations.map(loc => loc.longitude);
  
  const minLat = Math.min(...latitudes);
  const maxLat = Math.max(...latitudes);
  const minLng = Math.min(...longitudes);
  const maxLng = Math.max(...longitudes);
  
  // 2. Функция для преобразования географических координат в координаты канваса
  const convertCoordinates = (latitude, longitude, canvasWidth = 800, canvasHeight = 600) => {
    // Нормализуем координаты
    const normalizedLat = (latitude - minLat) / (maxLat - minLat);
    const normalizedLng = (longitude - minLng) / (maxLng - minLng);
    
    // Преобразуем в координаты канваса (Y инвертируем, так как в канвасе Y растет вниз)
    const x = normalizedLng * canvasWidth;
    const y = (1 - normalizedLat) * canvasHeight;
    
    return { x, y };
  };

  // 3. Создаем структуру вершин
  const vertices = locationsData.locations.map(loc => {
    const { x, y } = convertCoordinates(loc.latitude, loc.longitude);
    return {
      id: loc.id,
      name: loc.name,
      x,
      y
    };
  });

  // 4. Создаем структуру ребер
  const edges = locationsData.edges.map(edge => {
    // Используем текущий вес из weightsData, если он есть, иначе базовый
    const weight = weightsData[edge.id] || edge.time_coefficient;
    
    return {
      id: edge.id,
      from: edge.from,
      to: edge.to,
      weight: weight,
      distance_km: edge.distance_km,
      travel_time_minutes: edge.travel_time_minutes
    };
  });

  return {
    vertices,
    edges
  };
};