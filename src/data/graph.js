export const graph = {
  vertices: [
    // Центральные районы
    { id: 1, name: "Площадь Ленина", x: 150, y: 300, type: "center", special: "center" },
    { id: 2, name: "Проспект Революции", x: 200, y: 300, type: "main_road" },
    { id: 3, name: "Улица Кирова", x: 250, y: 300, type: "main_road" },
    { id: 4, name: "Площадь Победы", x: 200, y: 350, type: "center" },
    { id: 5, name: "Улица 20-летия Октября", x: 250, y: 350, type: "main_road" },
    { id: 6, name: "Проспект Труда", x: 300, y: 300, type: "main_road" },
    { id: 7, name: "Улица Остужева", x: 150, y: 350, type: "main_road" },
    { id: 8, name: "Площадь Дружбы", x: 300, y: 350, type: "center" },
    
    // Северные районы
    { id: 9, name: "ФитКофе", x: 80, y: 250, type: "landmark", special: "cafe" },
    { id: 10, name: "Коминтерновский", x: 200, y: 200, type: "district" },
    { id: 11, name: "Березовский", x: 350, y: 200, type: "district" },
    
    // Южные районы
    { id: 12, name: "Воронеж-Курск", x: 200, y: 400, type: "center", special: "station" },
    { id: 13, name: "Плехановская", x: 250, y: 400, type: "district" },
    { id: 14, name: "Западный Поелок", x: 100, y: 450, type: "district" },
    
    // Восточные районы
    { id: 15, name: "Олимпийский", x: 350, y: 300, type: "district" },
    { id: 16, name: "Центральный парк", x: 350, y: 250, type: "landmark", special: "park" },
    { id: 17, name: "Воронеж-Курск", x: 300, y: 400, type: "center", special: "station" },
    
    // Западные районы
    { id: 18, name: "Березовский", x: 100, y: 300, type: "district" },
    { id: 19, name: "Коминтерновский", x: 100, y: 350, type: "district" },
    { id: 20, name: "Советский", x: 150, y: 400, type: "district" }
  ],
  
  edges: [
    // Центральные связи
    { from: 1, to: 2, weight: 1, type: "main_road" },
    { from: 2, to: 3, weight: 1, type: "main_road" },
    { from: 3, to: 6, weight: 1, type: "main_road" },
    { from: 2, to: 4, weight: 1, type: "main_road" },
    { from: 4, to: 5, weight: 1, type: "main_road" },
    { from: 5, to: 8, weight: 1, type: "main_road" },
    { from: 1, to: 7, weight: 1, type: "main_road" },
    { from: 7, to: 4, weight: 1, type: "main_road" },
    { from: 7, to: 9, weight: 1, type: "secondary_road" },
    { from: 9, to: 4, weight: 1, type: "secondary_road" },
    { from: 4, to: 10, weight: 1, type: "main_road" },
    { from: 10, to: 8, weight: 1, type: "main_road" },
    { from: 3, to: 5, weight: 1, type: "main_road" },
    
    // Северные связи
    { from: 9, to: 10, weight: 1, type: "secondary_road" },
    { from: 10, to: 11, weight: 1, type: "main_road" },
    { from: 11, to: 15, weight: 1, type: "main_road" },
    
    // Южные связи
    { from: 12, to: 13, weight: 1, type: "main_road" },
    { from: 13, to: 17, weight: 1, type: "main_road" },
    { from: 12, to: 20, weight: 1, type: "main_road" },
    { from: 20, to: 19, weight: 1, type: "main_road" },
    { from: 19, to: 18, weight: 1, type: "main_road" },
    { from: 18, to: 1, weight: 1, type: "main_road" },
    
    // Восточные связи
    { from: 15, to: 8, weight: 1, type: "main_road" },
    { from: 15, to: 16, weight: 1, type: "secondary_road" },
    { from: 16, to: 11, weight: 1, type: "main_road" },
    
    // Западные связи
    { from: 18, to: 19, weight: 1, type: "main_road" },
    { from: 19, to: 20, weight: 1, type: "main_road" },
    { from: 19, to: 7, weight: 1, type: "main_road" }
  ]
};