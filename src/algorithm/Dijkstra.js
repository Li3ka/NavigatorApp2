export const dijkstra = (graph, startId, endId) => {
  const distances = {};
  const previous = {};
  const visited = new Set();

  // Инициализация
  graph.vertices.forEach(vertex => {
    distances[vertex.id] = Infinity;
    previous[vertex.id] = null;
  });
  distances[startId] = 0;

  // Основной цикл
  while (visited.size < graph.vertices.length) {
    let current = null;
    let minDistance = Infinity;

    // Находим вершину с минимальным расстоянием
    for (const vertex of graph.vertices) {
      if (!visited.has(vertex.id) && distances[vertex.id] < minDistance) {
        minDistance = distances[vertex.id];
        current = vertex.id;
      }
    }

    if (current === null || current === endId) break;

    visited.add(current);

    // Обновляем соседей
    const neighbors = getNeighbors(graph, current);
    for (const neighbor of neighbors) {
      const edge = getEdge(graph, current, neighbor);
      const alt = distances[current] + edge.weight;
      
      if (alt < distances[neighbor]) {
        distances[neighbor] = alt;
        previous[neighbor] = current;
      }
    }
  }

  // Восстанавливаем путь
  const path = [];
  let current = endId;
  while (current !== null) {
    path.unshift(current);
    current = previous[current];
  }

  return path[0] === startId 
    ? { 
        success: true,
        path,
        distance: distances[endId] 
      } 
    : { 
        success: false 
      };
};

// Вспомогательные функции
const getNeighbors = (graph, vertexId) => {
  const neighbors = new Set();
  graph.edges.forEach(edge => {
    if (edge.from === vertexId) neighbors.add(edge.to);
    if (edge.to === vertexId) neighbors.add(edge.from);
  });
  return Array.from(neighbors);
};

const getEdge = (graph, from, to) => {
  return graph.edges.find(e => 
    (e.from === from && e.to === to) || (e.from === to && e.to === from)
  );
};