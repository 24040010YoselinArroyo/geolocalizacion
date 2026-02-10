// Variables globales
let map;
let userMarker;
let placesMarkers = [];
let userLocation = null;
let locationCircle = null;
let accuracyCircle = null;

// Puntos fijos predefinidos (mínimo 3)
const fixedPoints = [
    {
        name: "Estación Central",
        lat: 40.4075,
        lng: -3.6919,
        type: "transporte",
        description: "Principal estación de trenes de la ciudad",
        emoji: "🚆",
        color: "#FF9800"
    },
    {
        name: "Plaza Mayor",
        lat: 40.4154,
        lng: -3.7074,
        type: "turismo",
        description: "Plaza histórica en el centro de la ciudad",
        emoji: "🏛️",
        color: "#E91E63"
    },
    {
        name: "Museo Nacional",
        lat: 40.4238,
        lng: -3.6889,
        type: "cultura",
        description: "Museo con colecciones de arte e historia",
        emoji: "🖼️",
        color: "#9C27B0"
    },
    {
        name: "Parque Central",
        lat: 40.4285,
        lng: -3.7148,
        type: "naturaleza",
        description: "Área verde para recreación y deportes",
        emoji: "🌳",
        color: "#4CAF50"
    },
    {
        name: "Hospital General",
        lat: 40.4002,
        lng: -3.6781,
        type: "salud",
        description: "Hospital principal de la zona",
        emoji: "🏥",
        color: "#F44336"
    }
];

// Tipos de lugares cercanos con emojis y colores
const placeTypes = {
    cafe: { emoji: "☕", color: "#795548", name: "Cafetería" },
    restaurant: { emoji: "🍽️", color: "#D32F2F", name: "Restaurante" },
    pharmacy: { emoji: "💊", color: "#1976D2", name: "Farmacia" },
    supermarket: { emoji: "🛒", color: "#388E3C", name: "Supermercado" },
    park: { emoji: "🌲", color: "#4CAF50", name: "Parque" },
    bank: { emoji: "🏦", color: "#FFC107", name: "Banco" },
    hotel: { emoji: "🏨", color: "#2196F3", name: "Hotel" },
    shop: { emoji: "🛍️", color: "#FF5722", name: "Tienda" }
};

// Inicialización cuando el DOM está listo
document.addEventListener('DOMContentLoaded', function() {
    // Inicializar el mapa con ubicación por defecto (Madrid)
    initMap(40.4168, -3.7038);
    
    // Añadir puntos fijos al mapa
    addFixedPoints();
    
    // Configurar botones
    document.getElementById('get-location-btn').addEventListener('click', getUserLocation);
    document.getElementById('reset-map-btn').addEventListener('click', resetMapView);
    document.getElementById('show-visualization-btn').addEventListener('click', showLocationVisualization);
    
    // Inicializar visualización de ubicación
    initLocationVisualization();
});

// Función para inicializar el mapa
function initMap(lat, lng) {
    // Si el mapa ya existe, eliminarlo
    if (map) {
        map.remove();
    }
    
    // Crear el mapa
    map = L.map('map', {
        zoomControl: false,
        attributionControl: false
    }).setView([lat, lng], 13);
    
    // Añadir control de zoom
    L.control.zoom({ position: 'topright' }).addTo(map);
    
    // Añadir capa de OpenStreetMap
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        maxZoom: 19
    }).addTo(map);
    
    // Añadir control de capas
    const baseLayers = {
        "Mapa Callejero": L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'),
        "Satélite": L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
            attribution: '© Esri'
        }),
        "Topográfico": L.tileLayer('https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenTopoMap'
        })
    };
    
    baseLayers["Mapa Callejero"].addTo(map);
    L.control.layers(baseLayers).addTo(map);
    
    // Añadir control de escala
    L.control.scale({ imperial: false, position: 'bottomleft' }).addTo(map);
    
    // Añadir control de atribución personalizado
    L.control.attribution({
        position: 'bottomright',
        prefix: '<a href="https://leafletjs.com" target="_blank">Leaflet</a>'
    }).addTo(map);
    
    // Evento para mostrar coordenadas al hacer clic en el mapa
    map.on('click', function(e) {
        showCoordinates(e.latlng.lat, e.latlng.lng);
    });
    
    updateMapStatus("Mapa inicializado. Haz clic en 'Obtener mi ubicación' para comenzar.");
    
    // Inicializar visualización de coordenadas
    showCoordinates(lat, lng);
}

// Función para mostrar coordenadas
function showCoordinates(lat, lng) {
    const latElement = document.getElementById('clicked-lat');
    const lngElement = document.getElementById('clicked-lng');
    
    if (latElement && lngElement) {
        latElement.textContent = lat.toFixed(6);
        lngElement.textContent = lng.toFixed(6);
        
        // Añadir animación
        latElement.style.color = '#FF6B6B';
        lngElement.style.color = '#4ECDC4';
        
        setTimeout(() => {
            latElement.style.color = '';
            lngElement.style.color = '';
        }, 1000);
    }
}

// Función para obtener la ubicación del usuario
function getUserLocation() {
    if (!navigator.geolocation) {
        showError("Tu navegador no soporta geolocalización.");
        return;
    }
    
    updateMapStatus("Obteniendo tu ubicación...");
    
    // Mostrar animación de carga
    const btn = document.getElementById('get-location-btn');
    const originalText = btn.innerHTML;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Localizando...';
    btn.disabled = true;
    
    // Opciones para geolocalización
    const options = {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0
    };
    
    navigator.geolocation.getCurrentPosition(
        // Éxito
        function(position) {
            const lat = position.coords.latitude;
            const lng = position.coords.longitude;
            const accuracy = position.coords.accuracy;
            
            userLocation = { lat, lng, accuracy };
            
            // Actualizar mapa con animación
            map.flyTo([lat, lng], 16, {
                duration: 1.5,
                easeLinearity: 0.25
            });
            
            // Añadir marcador del usuario
            addUserMarker(lat, lng, accuracy);
            
            // Actualizar información
            updateLocationInfo(lat, lng, accuracy);
            updateNearbyPlaces(lat, lng);
            
            // Mostrar visualización mejorada
            showEnhancedVisualization(lat, lng, accuracy);
            
            updateMapStatus("Ubicación obtenida correctamente. Precisión: " + Math.round(accuracy) + "m");
            
            // Restaurar botón
            btn.innerHTML = originalText;
            btn.disabled = false;
            
            // Mostrar notificación
            showNotification("Ubicación encontrada!", "success");
        },
        // Error
        function(error) {
            let errorMessage;
            switch(error.code) {
                case error.PERMISSION_DENIED:
                    errorMessage = "Permiso denegado. Por favor, habilita la geolocalización en tu navegador.";
                    break;
                case error.POSITION_UNAVAILABLE:
                    errorMessage = "La información de ubicación no está disponible.";
                    break;
                case error.TIMEOUT:
                    errorMessage = "La solicitud ha expirado. Intenta nuevamente.";
                    break;
                default:
                    errorMessage = "Error desconocido al obtener la ubicación.";
            }
            
            showError(errorMessage);
            updateMapStatus("Error: " + errorMessage);
            
            // Usar ubicación por defecto
            userLocation = { lat: 40.4168, lng: -3.7038, accuracy: 1000 };
            addUserMarker(40.4168, -3.7038, 1000);
            updateLocationInfo(40.4168, -3.7038, 1000);
            showEnhancedVisualization(40.4168, -3.7038, 1000);
            
            // Restaurar botón
            btn.innerHTML = originalText;
            btn.disabled = false;
            
            // Mostrar notificación de error
            showNotification(errorMessage, "error");
        },
        options
    );
}

// Función para añadir marcador del usuario
function addUserMarker(lat, lng, accuracy) {
    // Eliminar marcadores anteriores si existen
    if (userMarker) {
        userMarker.remove();
    }
    if (locationCircle) {
        locationCircle.remove();
    }
    if (accuracyCircle) {
        accuracyCircle.remove();
    }
    
    // Crear icono personalizado para el usuario
    const userIcon = L.divIcon({
        className: 'user-marker',
        html: '<div class="user-marker-inner"><div class="pulse-ring"></div></div>',
        iconSize: [30, 30],
        iconAnchor: [15, 15]
    });
    
    // Añadir marcador
    userMarker = L.marker([lat, lng], { 
        icon: userIcon,
        zIndexOffset: 1000
    })
    .addTo(map)
    .bindPopup(`
        <div class="custom-popup">
            <h4>Tu ubicación</h4>
            <div class="popup-content">
                <p><strong>Coordenadas:</strong><br>
                Latitud: ${lat.toFixed(6)}<br>
                Longitud: ${lng.toFixed(6)}</p>
                <p><strong>Precisión:</strong> ${Math.round(accuracy)} metros</p>
                <p><strong>Hora:</strong> ${new Date().toLocaleTimeString()}</p>
            </div>
        </div>
    `)
    .openPopup();
    
    // Añadir círculo de precisión con efecto de pulso
    accuracyCircle = L.circle([lat, lng], {
        color: '#4b6cb7',
        fillColor: '#4b6cb7',
        fillOpacity: 0.1,
        radius: accuracy
    }).addTo(map);
    
    // Añadir círculo interior para efecto visual
    locationCircle = L.circle([lat, lng], {
        color: '#96ceb4',
        fillColor: '#96ceb4',
        fillOpacity: 0.2,
        radius: 20
    }).addTo(map);
    
    // Añadir animación de pulso al círculo de precisión
    let pulse = true;
    setInterval(() => {
        if (accuracyCircle) {
            accuracyCircle.setStyle({
                fillOpacity: pulse ? 0.15 : 0.05
            });
            pulse = !pulse;
        }
    }, 1500);
    
    // Añadir estilo CSS para el marcador
    if (!document.querySelector('#user-marker-style')) {
        const style = document.createElement('style');
        style.id = 'user-marker-style';
        style.textContent = `
            .user-marker-inner {
                position: relative;
                width: 24px;
                height: 24px;
                background: linear-gradient(135deg, #4b6cb7, #96ceb4);
                border: 4px solid white;
                border-radius: 50%;
                box-shadow: 0 0 20px rgba(75, 108, 183, 0.8);
                animation: spin 4s linear infinite;
            }
            .pulse-ring {
                position: absolute;
                top: -10px;
                left: -10px;
                width: 40px;
                height: 40px;
                border: 2px solid #4b6cb7;
                border-radius: 50%;
                animation: pulse 2s infinite;
                opacity: 0;
            }
            @keyframes pulse {
                0% { transform: scale(0.5); opacity: 1; }
                100% { transform: scale(1.5); opacity: 0; }
            }
            @keyframes spin {
                0% { transform: rotate(0deg); }
                100% { transform: rotate(360deg); }
            }
            .custom-popup {
                font-family: 'Segoe UI', sans-serif;
            }
            .custom-popup h4 {
                margin: 0 0 10px 0;
                color: #182848;
                border-bottom: 2px solid #4b6cb7;
                padding-bottom: 5px;
            }
            .popup-content {
                font-size: 0.9rem;
            }
            .popup-content p {
                margin: 5px 0;
            }
        `;
        document.head.appendChild(style);
    }
}

// Función para añadir puntos fijos al mapa
function addFixedPoints() {
    // Limpiar marcadores anteriores
    clearPlaceMarkers();
    
    // Añadir cada punto fijo
    fixedPoints.forEach(point => {
        // Crear icono personalizado con emoji
        const icon = L.divIcon({
            className: 'fixed-point-marker',
            html: `<div style="background-color: ${point.color}; color: white; display: flex; align-items: center; justify-content: center; font-size: 16px; border-radius: 50%; width: 35px; height: 35px; border: 3px solid white; box-shadow: 0 0 10px rgba(0,0,0,0.3);">${point.emoji}</div>`,
            iconSize: [35, 35],
            iconAnchor: [17.5, 17.5]
        });
        
        // Crear marcador
        const marker = L.marker([point.lat, point.lng], { 
            icon: icon,
            title: point.name
        })
        .addTo(map)
        .bindPopup(`
            <div class="custom-popup">
                <h4>${point.emoji} ${point.name}</h4>
                <div class="popup-content">
                    <p><strong>Tipo:</strong> ${point.type.charAt(0).toUpperCase() + point.type.slice(1)}</p>
                    <p>${point.description}</p>
                    <hr>
                    <p><small><strong>Coordenadas:</strong><br>
                    Lat: ${point.lat.toFixed(4)}<br>
                    Lng: ${point.lng.toFixed(4)}</small></p>
                </div>
            </div>
        `);
        
        // Añadir animación de flotación
        let floatDirection = 1;
        setInterval(() => {
            const currentLatLng = marker.getLatLng();
            marker.setLatLng([currentLatLng.lat + (0.00001 * floatDirection), currentLatLng.lng]);
            floatDirection *= -1;
        }, 2000);
        
        placesMarkers.push(marker);
    });
    
    // Actualizar lista en sidebar
    updateFixedPointsList();
}

// Función para actualizar lista de puntos fijos en sidebar
function updateFixedPointsList() {
    const listElement = document.getElementById('places-list');
    listElement.innerHTML = '<h4><i class="fas fa-map-marker-alt"></i> Puntos de Interés Fijos</h4>';
    
    fixedPoints.forEach(point => {
        const item = document.createElement('div');
        item.className = 'place-item';
        item.innerHTML = `
            <div style="display: flex; align-items: center; gap: 10px;">
                <span style="font-size: 1.2rem;">${point.emoji}</span>
                <div>
                    <strong>${point.name}</strong><br>
                    <small style="color: ${point.color}; font-weight: bold;">${point.type.toUpperCase()}</small><br>
                    <small>${point.description}</small>
                </div>
            </div>
        `;
        
        item.addEventListener('click', () => {
            map.flyTo([point.lat, point.lng], 16, {
                duration: 1,
                easeLinearity: 0.25
            });
            
            // Resaltar el punto seleccionado
            placesMarkers.forEach(marker => {
                if (marker.getLatLng().lat === point.lat && marker.getLatLng().lng === point.lng) {
                    marker.openPopup();
                    
                    // Animación de resaltado
                    const icon = marker.getElement();
                    if (icon) {
                        icon.style.transform = 'scale(1.3)';
                        setTimeout(() => {
                            icon.style.transform = 'scale(1)';
                        }, 500);
                    }
                }
            });
        });
        
        listElement.appendChild(item);
    });
}

// Función para buscar lugares cercanos (simulación)
function updateNearbyPlaces(lat, lng) {
    // Generar lugares cercanos aleatorios
    const placeKeys = Object.keys(placeTypes);
    const places = [];
    
    for (let i = 0; i < 8; i++) {
        const typeKey = placeKeys[Math.floor(Math.random() * placeKeys.length)];
        const type = placeTypes[typeKey];
        const distance = Math.floor(Math.random() * 800) + 50;
        
        places.push({
            name: `${type.name} ${i + 1}`,
            type: typeKey,
            distance: distance,
            emoji: type.emoji,
            color: type.color
        });
    }
    
    // Ordenar por distancia
    places.sort((a, b) => a.distance - b.distance);
    
    // Actualizar lista en sidebar
    const listElement = document.getElementById('places-list');
    listElement.innerHTML = '<h4><i class="fas fa-location-arrow"></i> Lugares Cercanos</h4>';
    
    // Limpiar marcadores antiguos (excepto puntos fijos)
    clearPlaceMarkers(true);
    
    places.forEach(place => {
        // Calcular coordenadas aproximadas basadas en distancia y dirección aleatoria
        const angle = Math.random() * 2 * Math.PI;
        const distanceKm = place.distance / 1000;
        const latOffset = distanceKm * Math.cos(angle) / 111;
        const lngOffset = distanceKm * Math.sin(angle) / (111 * Math.cos(lat * Math.PI / 180));
        
        const placeLat = lat + latOffset;
        const placeLng = lng + lngOffset;
        
        // Crear elemento de lista
        const item = document.createElement('div');
        item.className = 'place-item';
        item.innerHTML = `
            <div style="display: flex; align-items: center; gap: 10px;">
                <span style="font-size: 1.2rem;">${place.emoji}</span>
                <div style="flex-grow: 1;">
                    <strong>${place.name}</strong><br>
                    <small style="color: ${place.color};">${place.distance}m • ${placeTypes[place.type].name}</small>
                </div>
                <span style="background: ${place.color}; color: white; padding: 2px 8px; border-radius: 10px; font-size: 0.8rem;">
                    ${place.distance}m
                </span>
            </div>
        `;
        
        // Añadir marcador en el mapa
        addNearbyMarker(placeLat, placeLng, place.name, place.type, place.color, place.emoji);
        
        item.addEventListener('click', () => {
            map.flyTo([placeLat, placeLng], 17, {
                duration: 1,
                easeLinearity: 0.25
            });
        });
        
        listElement.appendChild(item);
    });
}

// Función para añadir marcadores de lugares cercanos
function addNearbyMarker(lat, lng, name, type, color, emoji) {
    const icon = L.divIcon({
        className: 'nearby-marker',
        html: `<div style="background-color: ${color}; color: white; display: flex; align-items: center; justify-content: center; font-size: 14px; border-radius: 50%; width: 30px; height: 30px; border: 2px solid white; box-shadow: 0 0 8px rgba(0,0,0,0.3);">${emoji}</div>`,
        iconSize: [30, 30],
        iconAnchor: [15, 15]
    });
    
    const marker = L.marker([lat, lng], { 
        icon: icon,
        title: name
    })
    .addTo(map)
    .bindPopup(`
        <div class="custom-popup">
            <h4>${emoji} ${name}</h4>
            <div class="popup-content">
                <p><strong>Tipo:</strong> ${placeTypes[type].name}</p>
                <p><small><strong>Coordenadas:</strong><br>
                Lat: ${lat.toFixed(6)}<br>
                Lng: ${lng.toFixed(6)}</small></p>
            </div>
        </div>
    `);
    
    placesMarkers.push(marker);
}

// Función para actualizar información de ubicación
function updateLocationInfo(lat, lng, accuracy) {
    const detailsElement = document.getElementById('location-details');
    detailsElement.innerHTML = `
        <div class="location-info-header">
            <i class="fas fa-map-pin"></i> Información de Ubicación
        </div>
        <div class="location-info-grid">
            <div class="info-item">
                <span class="info-label">Latitud:</span>
                <span class="info-value coordinate-value">${lat.toFixed(6)}</span>
            </div>
            <div class="info-item">
                <span class="info-label">Longitud:</span>
                <span class="info-value coordinate-value">${lng.toFixed(6)}</span>
            </div>
            <div class="info-item">
                <span class="info-label">Precisión:</span>
                <span class="info-value">${Math.round(accuracy)} <small>metros</small></span>
            </div>
            <div class="info-item">
                <span class="info-label">Hora:</span>
                <span class="info-value">${new Date().toLocaleTimeString()}</span>
            </div>
        </div>
    `;
    
    // Añadir estilos si no existen
    if (!document.querySelector('#location-info-style')) {
        const style = document.createElement('style');
        style.id = 'location-info-style';
        style.textContent = `
            .location-info-header {
                background: linear-gradient(90deg, #4b6cb7, #182848);
                color: white;
                padding: 12px 15px;
                border-radius: 8px 8px 0 0;
                margin: -25px -25px 15px -25px;
                font-weight: bold;
                display: flex;
                align-items: center;
                gap: 10px;
            }
            .location-info-grid {
                display: grid;
                grid-template-columns: repeat(2, 1fr);
                gap: 15px;
            }
            .info-item {
                background: white;
                padding: 15px;
                border-radius: 8px;
                border: 1px solid rgba(75, 108, 183, 0.1);
            }
            .info-label {
                display: block;
                font-size: 0.9rem;
                color: #666;
                margin-bottom: 5px;
            }
            .info-value {
                display: block;
                font-size: 1.2rem;
                font-weight: bold;
                color: #182848;
            }
            .coordinate-value {
                font-family: 'Roboto Mono', monospace;
                color: #4b6cb7;
            }
            @media (max-width: 768px) {
                .location-info-grid {
                    grid-template-columns: 1fr;
                }
            }
        `;
        document.head.appendChild(style);
    }
}

// Función para mostrar visualización mejorada
function showEnhancedVisualization(lat, lng, accuracy) {
    const visualizationElement = document.getElementById('location-visualization');
    if (!visualizationElement) return;
    
    visualizationElement.innerHTML = `
        <h3><i class="fas fa-eye"></i> Visualización de Ubicación</h3>
        
        <div class="visualization-container">
            <div class="coordinates-display">
                <div class="coordinate-box">
                    <div class="coordinate-label"><i class="fas fa-arrows-alt-h"></i> Latitud</div>
                    <div class="coordinate-value" style="color: #FF6B6B;">${lat.toFixed(6)}</div>
                    <div class="coordinate-progress">
                        <div class="progress-bar" style="width: ${Math.abs(lat * 10) % 100}%; background: #FF6B6B;"></div>
                    </div>
                </div>
                
                <div class="coordinate-box">
                    <div class="coordinate-label"><i class="fas fa-arrows-alt-v"></i> Longitud</div>
                    <div class="coordinate-value" style="color: #4ECDC4;">${lng.toFixed(6)}</div>
                    <div class="coordinate-progress">
                        <div class="progress-bar" style="width: ${Math.abs(lng * 10) % 100}%; background: #4ECDC4;"></div>
                    </div>
                </div>
                
                <div class="coordinate-box">
                    <div class="coordinate-label"><i class="fas fa-bullseye"></i> Precisión</div>
                    <div class="coordinate-value" style="color: #45B7D1;">${Math.round(accuracy)}m</div>
                    <div class="accuracy-indicator">
                        <div class="accuracy-dot" style="background: ${getAccuracyColor(accuracy)};"></div>
                        <span class="accuracy-text">${getAccuracyText(accuracy)}</span>
                    </div>
                </div>
            </div>
            
            <div class="location-stats">
                <div class="stat-item">
                    <i class="fas fa-ruler"></i>
                    <div>
                        <div class="stat-value">${Math.round(accuracy)} m</div>
                        <div class="stat-label">Radio de precisión</div>
                    </div>
                </div>
                
                <div class="stat-item">
                    <i class="fas fa-map-marked-alt"></i>
                    <div>
                        <div class="stat-value">${getLocationQuality(accuracy)}</div>
                        <div class="stat-label">Calidad de ubicación</div>
                    </div>
                </div>
                
                <div class="stat-item">
                    <i class="fas fa-clock"></i>
                    <div>
                        <div class="stat-value">${new Date().toLocaleTimeString()}</div>
                        <div class="stat-label">Última actualización</div>
                    </div>
                </div>
            </div>
            
            <div class="visualization-hint">
                <i class="fas fa-lightbulb"></i>
                <span>Haz clic en cualquier punto del mapa para ver sus coordenadas</span>
            </div>
        </div>
    `;
    
    // Añadir animación a las barras de progreso
    setTimeout(() => {
        const progressBars = document.querySelectorAll('.progress-bar');
        progressBars.forEach(bar => {
            bar.style.transition = 'width 1.5s ease-in-out';
        });
    }, 100);
}

// Función auxiliar para obtener color según precisión
function getAccuracyColor(accuracy) {
    if (accuracy < 20) return '#4CAF50'; // Excelente
    if (accuracy < 50) return '#FFC107'; // Buena
    if (accuracy < 100) return '#FF9800'; // Aceptable
    return '#F44336'; // Baja
}

// Función auxiliar para obtener texto según precisión
function getAccuracyText(accuracy) {
    if (accuracy < 20) return 'Excelente';
    if (accuracy < 50) return 'Buena';
    if (accuracy < 100) return 'Aceptable';
    return 'Baja';
}

// Función para obtener calidad de ubicación
function getLocationQuality(accuracy) {
    if (accuracy < 10) return 'Muy Alta';
    if (accuracy < 25) return 'Alta';
    if (accuracy < 50) return 'Media';
    if (accuracy < 100) return 'Baja';
    return 'Muy Baja';
}

// Función para inicializar visualización de ubicación
function initLocationVisualization() {
    const mapSection = document.querySelector('.map-section');
    const visualizationHTML = `
        <div class="location-visualization">
            <h3><i class="fas fa-eye"></i> Visualización de Ubicación</h3>
            
            <div class="visualization-container">
                <div class="coordinates-display">
                    <div class="coordinate-box">
                        <div class="coordinate-label"><i class="fas fa-arrows-alt-h"></i> Latitud (clic en mapa)</div>
                        <div id="clicked-lat" class="coordinate-value" style="color: #FF6B6B;">40.416800</div>
                    </div>
                    
                    <div class="coordinate-box">
                        <div class="coordinate-label"><i class="fas fa-arrows-alt-v"></i> Longitud (clic en mapa)</div>
                        <div id="clicked-lng" class="coordinate-value" style="color: #4ECDC4;">-3.703800</div>
                    </div>
                </div>
                
                <div class="visualization-hint">
                    <i class="fas fa-mouse-pointer"></i>
                    <span>Haz clic en cualquier punto del mapa para ver sus coordenadas en tiempo real</span>
                </div>
            </div>
        </div>
    `;
    
    // Insertar después del mapa
    mapSection.insertAdjacentHTML('beforeend', visualizationHTML);
    
    // Añadir estilos para visualización
    const style = document.createElement('style');
    style.textContent = `
        .visualization-container {
            margin-top: 20px;
        }
        
        .coordinates-display {
            display: flex;
            gap: 20px;
            margin-bottom: 20px;
            flex-wrap: wrap;
        }
        
        .coordinate-box {
            flex: 1;
            min-width: 200px;
            padding: 20px;
            background: linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%);
            border-radius: 12px;
            text-align: center;
            box-shadow: 0 4px 15px rgba(0, 0, 0, 0.05);
            border: 1px solid rgba(75, 108, 183, 0.1);
            transition: transform 0.3s ease;
        }
        
        .coordinate-box:hover {
            transform: translateY(-5px);
            box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
        }
        
        .coordinate-label {
            font-size: 0.9rem;
            color: #666;
            margin-bottom: 10px;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 8px;
        }
        
        .coordinate-value {
            font-size: 1.5rem;
            font-weight: 700;
            font-family: 'Roboto Mono', monospace;
            margin: 10px 0;
            transition: color 0.3s ease;
        }
        
        .coordinate-progress {
            height: 6px;
            background: rgba(0, 0, 0, 0.1);
            border-radius: 3px;
            margin-top: 10px;
            overflow: hidden;
        }
        
        .progress-bar {
            height: 100%;
            border-radius: 3px;
            transition: width 0.5s ease;
        }
        
        .accuracy-indicator {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 10px;
            margin-top: 10px;
        }
        
        .accuracy-dot {
            width: 12px;
            height: 12px;
            border-radius: 50%;
            animation: pulse 2s infinite;
        }
        
        .accuracy-text {
            font-size: 0.9rem;
            font-weight: bold;
        }
        
        .location-stats {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 15px;
            margin: 25px 0;
        }
        
        .stat-item {
            display: flex;
            align-items: center;
            gap: 15px;
            padding: 15px;
            background: white;
            border-radius: 10px;
            box-shadow: 0 3px 10px rgba(0, 0, 0, 0.05);
            border-left: 4px solid #4b6cb7;
        }
        
        .stat-item i {
            font-size: 1.5rem;
            color: #4b6cb7;
        }
        
        .stat-value {
            font-weight: bold;
            color: #182848;
            font-size: 1.1rem;
        }
        
        .stat-label {
            font-size: 0.85rem;
            color: #666;
        }
        
        .visualization-hint {
            display: flex;
            align-items: center;
            gap: 10px;
            padding: 15px;
            background: linear-gradient(90deg, rgba(75, 108, 183, 0.1), rgba(150, 206, 180, 0.1));
            border-radius: 10px;
            color: #182848;
            font-size: 0.9rem;
            margin-top: 20px;
        }
        
        .visualization-hint i {
            color: #4b6cb7;
            font-size: 1.2rem;
        }
        
        @keyframes pulse {
            0% { opacity: 1; }
            50% { opacity: 0.5; }
            100% { opacity: 1; }
        }
    `;
    document.head.appendChild(style);
}

// Función para mostrar la visualización de ubicación
function showLocationVisualization() {
    if (!userLocation) {
        showNotification("Primero obtén tu ubicación", "info");
        return;
    }
    
    showEnhancedVisualization(userLocation.lat, userLocation.lng, userLocation.accuracy);
    
    // Animación para resaltar la visualización
    const vizElement = document.querySelector('.location-visualization');
    vizElement.style.transform = 'scale(1.02)';
    vizElement.style.boxShadow = '0 15px 40px rgba(75, 108, 183, 0.3)';
    
    setTimeout(() => {
        vizElement.style.transform = 'scale(1)';
        vizElement.style.boxShadow = '';
    }, 500);
    
    // Desplazar hasta la visualización
    vizElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

// Función para limpiar marcadores
function clearPlaceMarkers(keepFixed = false) {
    if (keepFixed) {
        // Mantener solo los primeros N marcadores (puntos fijos)
        const fixedMarkersCount = fixedPoints.length;
        const markersToRemove = placesMarkers.slice(fixedMarkersCount);
        
        markersToRemove.forEach(marker => marker.remove());
        placesMarkers = placesMarkers.slice(0, fixedMarkersCount);
    } else {
        placesMarkers.forEach(marker => marker.remove());
        placesMarkers = [];
    }
}

// Función para reiniciar vista del mapa
function resetMapView() {
    if (userLocation) {
        map.flyTo([userLocation.lat, userLocation.lng], 15, {
            duration: 1,
            easeLinearity: 0.25
        });
    } else {
        map.flyTo([40.4168, -3.7038], 13, {
            duration: 1,
            easeLinearity: 0.25
        });
    }
    
    updateMapStatus("Vista del mapa reiniciada.");
    showNotification("Vista del mapa centrada", "info");
}

// Función para actualizar estado del mapa
function updateMapStatus(message) {
    const statusElement = document.getElementById('map-status');
    if (statusElement) {
        statusElement.textContent = message;
        
        // Efecto visual en el estado
        statusElement.style.color = '#4b6cb7';
        statusElement.style.fontWeight = 'bold';
        
        setTimeout(() => {
            statusElement.style.color = '';
            statusElement.style.fontWeight = '';
        }, 1000);
    }
}

// Función para mostrar notificaciones
function showNotification(message, type = 'info') {
    // Eliminar notificación anterior si existe
    const existingNotification = document.querySelector('.custom-notification');
    if (existingNotification) {
        existingNotification.remove();
    }
    
    const notification = document.createElement('div');
    notification.className = `custom-notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
            <span>${message}</span>
        </div>
        <button class="notification-close"><i class="fas fa-times"></i></button>
    `;
    
    document.body.appendChild(notification);
    
    // Estilos para la notificación
    if (!document.querySelector('#notification-style')) {
        const style = document.createElement('style');
        style.id = 'notification-style';
        style.textContent = `
            .custom-notification {
                position: fixed;
                top: 20px;
                right: 20px;
                background: white;
                padding: 15px 20px;
                border-radius: 10px;
                box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
                display: flex;
                align-items: center;
                gap: 15px;
                z-index: 10000;
                transform: translateX(150%);
                animation: slideIn 0.5s forwards;
                max-width: 400px;
                border-left: 4px solid #4b6cb7;
            }
            
            .notification-success {
                border-left-color: #4CAF50;
            }
            
            .notification-error {
                border-left-color: #F44336;
            }
            
            .notification-info {
                border-left-color: #2196F3;
            }
            
            .notification-content {
                display: flex;
                align-items: center;
                gap: 10px;
                flex-grow: 1;
            }
            
            .notification-content i {
                font-size: 1.2rem;
            }
            
            .notification-success .notification-content i {
                color: #4CAF50;
            }
            
            .notification-error .notification-content i {
                color: #F44336;
            }
            
            .notification-info .notification-content i {
                color: #2196F3;
            }
            
            .notification-close {
                background: none;
                border: none;
                cursor: pointer;
                color: #666;
                font-size: 1rem;
                padding: 5px;
                border-radius: 50%;
                width: 30px;
                height: 30px;
                display: flex;
                align-items: center;
                justify-content: center;
                transition: background 0.2s;
            }
            
            .notification-close:hover {
                background: rgba(0, 0, 0, 0.05);
            }
            
            @keyframes slideIn {
                to { transform: translateX(0); }
            }
            
            @keyframes slideOut {
                from { transform: translateX(0); }
                to { transform: translateX(150%); }
            }
        `;
        document.head.appendChild(style);
    }
    
    // Cerrar notificación después de 5 segundos
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.5s forwards';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
        }, 500);
    }, 5000);
    
    // Botón para cerrar manualmente
    notification.querySelector('.notification-close').addEventListener('click', () => {
        notification.style.animation = 'slideOut 0.5s forwards';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
        }, 500);
    });
}

// Función para mostrar errores
function showError(message) {
    const detailsElement = document.getElementById('location-details');
    detailsElement.innerHTML = `
        <div class="error-message">
            <div class="error-header">
                <i class="fas fa-exclamation-triangle"></i> Error de Geolocalización
            </div>
            <div class="error-content">
                ${message}
            </div>
            <button class="error-retry" onclick="getUserLocation()">
                <i class="fas fa-redo"></i> Intentar nuevamente
            </button>
        </div>
    `;
    
    // Añadir estilo para error
    if (!document.querySelector('#error-style')) {
        const style = document.createElement('style');
        style.id = 'error-style';
        style.textContent = `
            .error-message {
                background: linear-gradient(135deg, #ffe8e8 0%, #ffd6d6 100%);
                color: #c33;
                padding: 20px;
                border-radius: 12px;
                border-left: 5px solid #c33;
                box-shadow: 0 5px 20px rgba(195, 51, 51, 0.1);
            }
            
            .error-header {
                display: flex;
                align-items: center;
                gap: 10px;
                font-weight: bold;
                margin-bottom: 10px;
                font-size: 1.1rem;
            }
            
            .error-content {
                margin-bottom: 15px;
                line-height: 1.5;
            }
            
            .error-retry {
                background: #c33;
                color: white;
                border: none;
                padding: 10px 20px;
                border-radius: 6px;
                cursor: pointer;
                display: flex;
                align-items: center;
                gap: 8px;
                font-weight: bold;
                transition: background 0.3s;
            }
            
            .error-retry:hover {
                background: #a22;
            }
        `;
        document.head.appendChild(style);
    }
    
    // Mostrar notificación de error
    showNotification(message, "error");
}