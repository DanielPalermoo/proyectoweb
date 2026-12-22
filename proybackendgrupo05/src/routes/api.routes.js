const express = require('express');
const router = express.Router();

router.get('/paises', async (req, res) => {
  try {
    const response = await fetch(
      'https://countries.dev/countries?fields=name,alpha3Code,currencies'
    );

    if (!response.ok) {
      return res.status(response.status).json({
        message: 'Error desde countries.dev'
      });
    }

    const data = await response.json();
    res.json(data);

  } catch (error) {
    console.error('Error al obtener países:', error);
    res.status(500).json({
      message: 'Error al obtener países'
    });
  }
});

module.exports = router;