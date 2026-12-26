const INITIAL_CENTER = [-7.275, 112.742];
const INITIAL_ZOOM = 12;

const map = L.map("map", {
  center: INITIAL_CENTER,
  zoom: INITIAL_ZOOM,
  zoomControl: true
});

const osmLayer = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19,
  attribution: "&copy; OpenStreetMap contributors"
});

const topoLayer = L.tileLayer("https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png", {
  maxZoom: 17,
  attribution: "&copy; OpenStreetMap contributors, SRTM"
});

osmLayer.addTo(map);

const transportLocations = [
  {
    id: "pasar-turi",
    name: "Stasiun Surabaya Pasar Turi",
    category: "Stasiun Kereta Api",
    address: "Jl. Semarang No. 1, Gundih, Bubutan, Surabaya",
    description: "Simpul utama perjalanan kereta api jarak jauh koridor utara Jawa.",
    coords: [-7.2427, 112.7314]
  },
  {
    id: "gubeng",
    name: "Stasiun Surabaya Gubeng",
    category: "Stasiun Kereta Api",
    address: "Jl. Gubeng Masjid No. 1, Pacar Keling, Tambaksari, Surabaya",
    description: "Stasiun besar penghubung jalur timur, selatan, dan komuter Surabaya.",
    coords: [-7.2654, 112.7524]
  },
  {
    id: "wonokromo",
    name: "Stasiun Wonokromo",
    category: "Stasiun Kereta Api",
    address: "Jl. Stasiun Wonokromo, Jagir, Wonokromo, Surabaya",
    description: "Titik transit kereta lokal dan penghubung ke arah selatan kota.",
    coords: [-7.2994, 112.7319]
  },
  {
    id: "joyoboyo",
    name: "Terminal & Halte Intermoda Joyoboyo",
    category: "Terminal / Transit",
    address: "Jl. Joyoboyo, Sawunggaling, Wonokromo, Surabaya",
    description: "Pusat integrasi angkutan feeder, bus kota, dan akses kawasan selatan.",
    coords: [-7.3029, 112.7361]
  },
  {
    id: "purabaya",
    name: "Terminal Purabaya (Bungurasih)",
    category: "Terminal Antarkota",
    address: "Jl. Letjen Sutoyo, Bungurasih, Waru, perbatasan Surabaya–Sidoarjo",
    description: "Gerbang utama transportasi bus antarkota antarprovinsi di selatan.",
    coords: [-7.3458, 112.7219]
  }
];

const markersGroup = L.layerGroup();
const listContainer = document.getElementById("location-list");
const detailBadge = document.querySelector("#location-detail .badge");
const detailName = document.getElementById("detail-name");
const detailCategory = document.getElementById("detail-category");
const detailAddress = document.getElementById("detail-address");
const detailDesc = document.getElementById("detail-desc");

const markerRefs = {};

function updateInfoPanel(loc) {
  detailBadge.textContent = loc.category;
  detailName.textContent = loc.name;
  detailCategory.innerHTML = `<strong>Kategori:</strong> ${loc.category}`;
  detailAddress.innerHTML = `<strong>Alamat:</strong> ${loc.address}`;
  detailDesc.innerHTML = `<strong>Deskripsi:</strong> ${loc.description}`;

  document.querySelectorAll(".location-list button").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.id === loc.id);
  });
}

transportLocations.forEach((loc) => {
  const popupHtml = `
    <div style="min-width:190px">
      <strong>${loc.name}</strong><br/>
      <span><em>Kategori:</em> ${loc.category}</span><br/>
      <span><em>Alamat:</em> ${loc.address}</span><br/>
      <p style="margin-top:6px">${loc.description}</p>
    </div>
  `;

  const marker = L.marker(loc.coords).bindPopup(popupHtml);
  marker.on("click", () => updateInfoPanel(loc));
  marker.addTo(markersGroup);
  markerRefs[loc.id] = marker;

  const li = document.createElement("li");
  const button = document.createElement("button");
  button.type = "button";
  button.dataset.id = loc.id;
  button.textContent = `${loc.name} (${loc.category})`;
  button.addEventListener("click", () => {
    map.setView(loc.coords, 14, { animate: true });
    marker.openPopup();
    updateInfoPanel(loc);
  });
  li.appendChild(button);
  listContainer.appendChild(li);
});

markersGroup.addTo(map);

// Polyline: Koridor penghubung simpul transportasi utama
const corridorCoords = transportLocations.map((loc) => loc.coords);
const corridorLine = L.polyline(corridorCoords, {
  color: "#ea580c",
  weight: 4,
  opacity: 0.85,
  dashArray: "8 6"
}).bindPopup("<strong>Polyline:</strong> Koridor Penghubung Simpul Transportasi Surabaya");

// Polygon: Zona inti mobilitas perkotaan
const mobilityZoneCoords = [
  [-7.236, 112.718],
  [-7.238, 112.768],
  [-7.312, 112.764],
  [-7.315, 112.716]
];
const mobilityZone = L.polygon(mobilityZoneCoords, {
  color: "#0284c7",
  weight: 2,
  fillColor: "#0284c7",
  fillOpacity: 0.18
}).bindPopup("<strong>Polygon:</strong> Zona Inti Layanan Transportasi Perkotaan");

const overlays = {
  "Marker Lokasi": markersGroup,
  "Koridor (Polyline)": corridorLine,
  "Zona Inti (Polygon)": mobilityZone
};

corridorLine.addTo(map);
mobilityZone.addTo(map);

L.control.layers(
  { "OpenStreetMap": osmLayer, "Topo Map": topoLayer },
  overlays,
  { collapsed: false }
).addTo(map);

document.getElementById("btn-zoom-in").addEventListener("click", () => map.zoomIn());
document.getElementById("btn-zoom-out").addEventListener("click", () => map.zoomOut());
document.getElementById("btn-reset").addEventListener("click", () => {
  map.setView(INITIAL_CENTER, INITIAL_ZOOM);
});
