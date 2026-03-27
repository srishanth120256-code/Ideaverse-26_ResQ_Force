import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";

// Fix marker icon issue (IMPORTANT)
import L from "leaflet";
// import markerIcon from "leaflet/dist/images/marker-icon.png";
// import markerShadow from "leaflet/dist/images/marker-shadow.png";

// const DefaultIcon = L.icon({
//   iconUrl: markerIcon,
//   shadowUrl: markerShadow,
// });

// L.Marker.prototype.options.icon = DefaultIcon;

interface Issue {
  id: number;
  triage: string;
  status: string;
  location: {
    lat: number;
    lon: number;
  };
}

const AdminMap = () => {
  const [cases, setCases] = useState<Issue[]>([]);

  // Fetch issues from backend
  useEffect(() => {
    fetch("http://127.0.0.1:5000/issues")
      .then((res) => res.json())
      .then((data) => {
        console.log("Fetched Issues:", data);
        setCases(data);
      })
      .catch((err) => console.error("Error fetching data:", err));
  }, []);

  return (
    <div style={{ padding: "20px" }}>
      <h2 style={{ marginBottom: "10px" }}>Live Emergency Map</h2>

      <MapContainer
        center={[13.0827, 80.2707]} // Chennai default
        zoom={13}
        style={{
          height: "500px",
          width: "100%",
          borderRadius: "12px",
        }}
      >
        <TileLayer
          attribution='&copy; OpenStreetMap contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {cases.map((c) => {
          if (!c.location || !c.location.lat || !c.location.lon) return null;

          return (
            <Marker
              key={c.id}
              position={[c.location.lat, c.location.lon]}
            >
              <Popup>
                <b>Case ID:</b> {c.id} <br />
                <b>Triage:</b> {c.triage} <br />
                <b>Status:</b> {c.status}
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
};

export default AdminMap;