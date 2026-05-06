const express = require("express");
const cors = require("cors");

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

app.get("/api/marcas-motos", async (req, res) => {
  try {
    const response = await fetch(
      "https://vpic.nhtsa.dot.gov/api/vehicles/GetMakesForVehicleType/motorcycle?format=json"
    );

    if (!response.ok) {
      return res.status(502).json({
        error: "No fue posible obtener datos de la API externa"
      });
    }

    const data = await response.json();
    const marcas = (data.Results || []).map((item) => ({
      id: item.MakeId,
      nombre: item.MakeName
    }));

    return res.json(marcas);
  } catch (error) {
    return res.status(500).json({
      error: "Error inesperado consultando la API externa"
    });
  }
});

app.get("/", (req, res) => {
  res.send("Backend activo. Usa /api/marcas-motos");
});

app.listen(PORT, () => {
  console.log(`Backend escuchando en http://localhost:${PORT}`);
});
