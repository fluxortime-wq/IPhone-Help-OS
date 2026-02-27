import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_FILE = path.join(__dirname, 'data.json');

// GitHub Configuration
const GITHUB_TOKEN = process.env.GITHUB_TOKEN;
const GITHUB_OWNER = process.env.GITHUB_OWNER;
const GITHUB_REPO = process.env.GITHUB_REPO;
const GITHUB_FILE_PATH = 'data.json';
const GITHUB_BRANCH = 'main'; // Default branch

let githubFileSha: string | null = null;

// Initial data structure
const INITIAL_DATA = {
  orders: [],
  settings: {
    shopName: 'IPhone Help',
    cnpj: '00.000.000/0001-00',
    address: 'Rua da Tecnologia, 123 - Centro',
    phone: '(11) 99999-9999',
    email: 'contato@iphonehelp.com.br',
    defaultWarrantyDays: 90,
    customTerms: 'A garantia cobre apenas as peças substituídas e o serviço executado. Não cobre danos por líquidos ou quedas.'
  }
};

// Ensure local data file exists
if (!fs.existsSync(DATA_FILE)) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(INITIAL_DATA, null, 2));
}

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// Add cache control headers
app.use((req, res, next) => {
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.set('Pragma', 'no-cache');
  res.set('Expires', '0');
  res.set('Surrogate-Control', 'no-store');
  next();
});

// Helper to read data (Async)
const readData = async () => {
  // Try GitHub first if configured
  if (GITHUB_TOKEN && GITHUB_OWNER && GITHUB_REPO) {
    try {
      console.log('Fetching data from GitHub...');
      const url = `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/contents/${GITHUB_FILE_PATH}?ref=${GITHUB_BRANCH}`;
      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${GITHUB_TOKEN}`,
          'Accept': 'application/vnd.github.v3+json',
          'User-Agent': 'iphone-help-app'
        }
      });

      if (response.ok) {
        const data = await response.json();
        githubFileSha = data.sha;
        const content = Buffer.from(data.content, 'base64').toString('utf-8');
        return JSON.parse(content);
      } else if (response.status === 404) {
        console.log('File not found on GitHub, using initial data.');
        return INITIAL_DATA;
      } else {
        console.error('GitHub API Error:', response.status, response.statusText);
      }
    } catch (error) {
      console.error('Error reading from GitHub:', error);
    }
  }

  // Fallback to local file
  try {
    if (!fs.existsSync(DATA_FILE)) {
      return INITIAL_DATA;
    }
    const data = fs.readFileSync(DATA_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading local data:', error);
    return INITIAL_DATA;
  }
};

// Helper to write data (Async)
const writeData = async (data: any) => {
  // Try GitHub first if configured
  if (GITHUB_TOKEN && GITHUB_OWNER && GITHUB_REPO) {
    try {
      console.log('Saving data to GitHub...');
      const content = Buffer.from(JSON.stringify(data, null, 2)).toString('base64');
      const url = `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/contents/${GITHUB_FILE_PATH}`;
      
      const body: any = {
        message: 'Update data.json via App',
        content: content,
        branch: GITHUB_BRANCH
      };

      if (githubFileSha) {
        body.sha = githubFileSha;
      }

      const response = await fetch(url, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${GITHUB_TOKEN}`,
          'Accept': 'application/vnd.github.v3+json',
          'User-Agent': 'iphone-help-app',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(body)
      });

      if (response.ok) {
        const responseData = await response.json();
        githubFileSha = responseData.content.sha;
        console.log('Successfully saved to GitHub');
      } else {
        const errorText = await response.text();
        console.error('Failed to save to GitHub:', response.status, errorText);
      }
    } catch (error) {
      console.error('Error writing to GitHub:', error);
    }
  }

  // Always write to local file as backup/cache
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
  } catch (error) {
    console.error('Error writing local data:', error);
  }
};

// API Routes
app.get('/api/orders', async (req, res) => {
  const data = await readData();
  res.json(data.orders || []);
});

app.post('/api/orders', async (req, res) => {
  try {
    const data = await readData();
    const newOrder = req.body;
    
    // Generate ID if not present
    if (!newOrder.id) {
      const maxId = (data.orders || []).reduce((max: number, order: any) => {
        const num = parseInt(String(order.id), 10);
        return !isNaN(num) && num > max ? num : max;
      }, 0);
      newOrder.id = String(maxId + 1).padStart(3, '0');
    }

    data.orders = data.orders || [];
    
    // Check if ID already exists
    const existingIndex = data.orders.findIndex((o: any) => String(o.id) === String(newOrder.id));
    
    if (existingIndex !== -1) {
      console.log(`Order ${newOrder.id} already exists, updating instead of creating duplicate.`);
      data.orders[existingIndex] = { ...data.orders[existingIndex], ...newOrder };
      res.status(200).json(data.orders[existingIndex]);
    } else {
      data.orders.push(newOrder);
      res.status(201).json(newOrder);
    }
    
    await writeData(data);
  } catch (error) {
    console.error('Error creating order:', error);
    res.status(500).json({ error: 'Failed to create order' });
  }
});

app.put('/api/orders/:id', async (req, res) => {
  const data = await readData();
  const { id } = req.params;
  const updatedOrder = req.body;
  
  const index = (data.orders || []).findIndex((o: any) => String(o.id) === String(id));
  
  if (index !== -1) {
    data.orders[index] = { ...data.orders[index], ...updatedOrder };
    await writeData(data);
    res.json(data.orders[index]);
  } else {
    res.status(404).json({ error: 'Order not found' });
  }
});

app.delete('/api/orders/:id', async (req, res) => {
  const data = await readData();
  const { id } = req.params;
  
  const initialLength = (data.orders || []).length;
  data.orders = (data.orders || []).filter((o: any) => String(o.id) !== String(id));
  
  if (data.orders.length < initialLength) {
    await writeData(data);
    res.json({ success: true });
  } else {
    res.status(404).json({ error: 'Order not found' });
  }
});

app.get('/api/settings', async (req, res) => {
  const data = await readData();
  res.json(data.settings || INITIAL_DATA.settings);
});

app.post('/api/settings', async (req, res) => {
  const data = await readData();
  const newSettings = req.body;
  data.settings = { ...data.settings, ...newSettings };
  await writeData(data);
  res.json(data.settings);
});

// Vite middleware setup
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // Serve static files in production
    const distPath = path.join(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
    if (GITHUB_TOKEN && GITHUB_OWNER && GITHUB_REPO) {
      console.log(`GitHub Sync Enabled: ${GITHUB_OWNER}/${GITHUB_REPO}`);
    } else {
      console.log('GitHub Sync Disabled (Missing Environment Variables)');
    }
  });
}

startServer();
