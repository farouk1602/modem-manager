# 🌐 Modem Manager

Interface web moderne pour gérer ton modem Huawei HG520b

## 🎯 Fonctionnalités

- ⚡ **Redémarrage du modem** - Redémarre le modem en 1 clic
- 📊 **Test de vitesse** - Mesure ta connexion internet
- 📱 **DHCP Table** - Affiche tous les appareils connectés
- 📱 **Responsive Design** - Fonctionne sur tous les appareils

## 🚀 Installation

### Client (Frontend)
```bash
cd client
npm install
npm run dev
```

### Server (Backend)
```bash
cd server
npm install
node index.js
```

L'app sera disponible sur `http://localhost:5173`

## 🔧 Architecture

- **Frontend:** React + Material-UI + Vite
- **Backend:** Node.js + Express
- **Modem:** Huawei HG520b (192.168.1.1)

## 📄 Licence

MIT
