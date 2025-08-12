const exp = require('express');

const ax = require('axios');

const app = exp();

const PORT = 8080;

const MaxSize = 5;

const cache = new Map();

 
function getLeastFreqKey() {

  let minFreq = Infinity;

  let LeastFreqKey = null;

  for (const [key, value] of cache.entries()) {

    if (value.freq < minFreq) {

      minFreq = value.freq;

      LeastFreqKey = key;

    }

  }

  return LeastFreqKey;

}

 
function updateFrequency(key) {

  if (cache.has(key)) {

    cache.get(key).freq += 1;

  }

}

 
app.get('/proxy', async (req, res) => {

  const url = req.query.url;

  if (!url) return res.status(400).send('No parameter');


  if (cache.has(url)) {

    updateFrequency(url);

    console.log(`Fetched from the cache... ${url}`);

    return res.send(cache.get(url).data);

  }


  try {

    const response = await ax.get(url);

    const data = response.data;


    if (cache.size >= MaxSize) {

      const leastFreqKey = getLeastFreqKey();

      console.log(`key: ${leastFreqKey} - removed(Less freq`);

      cache.delete(leastFreqKey);

    }


    cache.set(url, { data, freq: 1 });

    console.log(`${url} — added to cache`);

    res.send(data);

  } catch (err) {

    console.error(`Not fetched ${url}:`, err.message);

    res.status(500).send('Error fetching URL');

  }

});

// Start server

app.listen(PORT, () => {

  console.log(`Proxy Server running......`);

});
 