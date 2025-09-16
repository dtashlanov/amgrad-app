// netlify/functions/apartments.js

const https = require('https');

function fetchData(url) {
  return new Promise((resolve, reject) => {
    https.get(url, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => { resolve(data); });
    }).on('error', (err) => { reject(err); });
  });
}

function parseApartments(xmlData) {
    const apartments = [];
    const adRegex = /<Ad>([\s\S]*?)<\/Ad>/g;
    let match;
    while ((match = adRegex.exec(xmlData)) !== null) {
        const adContent = match[1];
        const getValue = (tag) => {
            const regex = new RegExp(`<${tag}>([\\s\\S]*?)<\\/${tag}>`);
            const result = adContent.match(regex);
            return result ? result[1].replace(/<!\[CDATA\[|\]\]>/g, '').trim() : '';
        };
        const getImages = () => {
            const images = [];
            const imageRegex = /<Image url="([^"]+)"/g;
            let imageMatch;
            while ((imageMatch = imageRegex.exec(adContent)) !== null) { images.push(imageMatch[1]); }
            return images;
        };
        const rooms = parseInt(getValue('Rooms'), 10);
        const category = getValue('Category');
        let type = `${rooms}-комнатная квартира`;
        if (rooms === 0 || category === 'Квартира-студия') { type = 'Студия'; }
        else if (rooms === 1) { type = '1-комнатная квартира'; }
        const description = getValue('Description');
        let finishingType = 'Квартира без ремонта';
        if (description.toLowerCase().includes('с ремонтом')) { finishingType = 'Квартира с ремонтом'; }
        else if (description.toLowerCase().includes('подготовкой к ремонту') || description.toLowerCase().includes('white box')) { finishingType = 'Квартира с подготовкой к ремонту'; }
        const images = getImages();
        apartments.push({
            id: getValue('Id'), type: type, finishing_type: finishingType, area: parseFloat(getValue('Area')),
            price: parseInt(getValue('Price'), 10), floor: parseInt(getValue('Floor'), 10), rooms: rooms,
            description: description, layout_image: images[0] || '', photos: images
        });
    }
    return apartments;
}

exports.handler = async (event, context) => {
  const PROFITBASE_URL = 'https://pb16504.profitbase.ru/export/avito/67b4373e5f4d764afe6a9694325644f2';
  try {
    const xmlData = await fetchData(PROFITBASE_URL);
    const apartments = parseApartments(xmlData);
    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
      body: JSON.stringify(apartments),
    };
  } catch (error) {
    console.error('Error:', error);
    return { statusCode: 500, body: JSON.stringify({ error: 'Failed to fetch apartment data' }) };
  }
};